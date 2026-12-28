import { defineEventHandler, readBody, createError } from 'h3'

const encoder = new TextEncoder()

function toHex(buffer: ArrayBuffer): string {
  return Array.from(new Uint8Array(buffer))
    .map(b => b.toString(16).padStart(2, '0'))
    .join('')
}

function base64ToUint8Array(base64: string): Uint8Array {
  const binary = atob(base64)
  const bytes = new Uint8Array(binary.length)
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i)
  }
  return bytes
}

async function sha256Hex(data: Uint8Array | string): Promise<string> {
  const bytes = typeof data === 'string' ? encoder.encode(data) : data
  const digest = await crypto.subtle.digest('SHA-256', bytes as BufferSource)
  return toHex(digest)
}

async function hmacSha256(key: Uint8Array | string, data: string): Promise<Uint8Array> {
  const keyBytes = typeof key === 'string' ? encoder.encode(key) : key
  const cryptoKey = await crypto.subtle.importKey(
    'raw',
    keyBytes as BufferSource,
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign']
  )
  const sig = await crypto.subtle.sign('HMAC', cryptoKey, encoder.encode(data))
  return new Uint8Array(sig)
}

async function getSignatureKey(secretKey: string, dateStamp: string, region: string, service: string): Promise<Uint8Array> {
  const kDate = await hmacSha256(`AWS4${secretKey}`, dateStamp)
  const kRegion = await hmacSha256(kDate, region)
  const kService = await hmacSha256(kRegion, service)
  return hmacSha256(kService, 'aws4_request')
}

export default defineEventHandler(async (event) => {
  const body = await readBody<{ imageBase64?: string; userId?: string }>(event)
  if (!body?.imageBase64) {
    throw createError({ statusCode: 400, statusMessage: 'Missing imageBase64' })
  }

  const config = useRuntimeConfig()
  const accountId = config.r2AccountId as string
  const accessKeyId = config.r2AccessKeyId as string
  const secretAccessKey = config.r2SecretAccessKey as string
  const bucketName = config.r2BucketName as string
  const publicUrl = (config.r2PublicUrl as string).replace(/\/$/, '')

  // If R2 is not configured yet, cleanly return the compressed data URL so meal logging still works
  if (!accountId || !accessKeyId || !secretAccessKey || !bucketName || !publicUrl) {
    return {
      success: true,
      storage: 'inline-compressed',
      url: body.imageBase64
    }
  }

  try {
    const match = body.imageBase64.match(/^data:(image\/[a-zA-Z0-9+.-]+);base64,(.+)$/)
    const contentType = match?.[1] || 'image/webp'
    const base64Payload = match?.[2] || body.imageBase64.replace(/^data:image\/\w+;base64,/, '')
    const ext = contentType.includes('webp') ? 'webp' : contentType.includes('png') ? 'png' : 'jpg'
    const bytes = base64ToUint8Array(base64Payload)

    const safeUser = (body.userId || 'guest').replace(/[^a-zA-Z0-9_-]/g, '')
    const dateFolder = new Date().toISOString().slice(0, 10)
    const objectKey = `meals/${safeUser}/${dateFolder}/${Date.now()}-${Math.random().toString(36).slice(2, 7)}.${ext}`

    const host = `${accountId}.r2.cloudflarestorage.com`
    const canonicalUri = `/${bucketName}/${objectKey}`
    const endpoint = `https://${host}${canonicalUri}`

    const now = new Date()
    const amzDate = now.toISOString().replace(/[:-]|\.\d{3}/g, '')
    const dateStamp = amzDate.slice(0, 8)
    const region = 'auto'
    const service = 's3'
    const payloadHash = await sha256Hex(bytes)

    const canonicalHeaders =
      `content-type:${contentType}\n` +
      `host:${host}\n` +
      `x-amz-content-sha256:${payloadHash}\n` +
      `x-amz-date:${amzDate}\n`
    const signedHeaders = 'content-type;host;x-amz-content-sha256;x-amz-date'

    const canonicalRequest = [
      'PUT',
      canonicalUri,
      '',
      canonicalHeaders,
      signedHeaders,
      payloadHash
    ].join('\n')

    const credentialScope = `${dateStamp}/${region}/${service}/aws4_request`
    const stringToSign = [
      'AWS4-HMAC-SHA256',
      amzDate,
      credentialScope,
      await sha256Hex(canonicalRequest)
    ].join('\n')

    const signingKey = await getSignatureKey(secretAccessKey, dateStamp, region, service)
    const signature = toHex((await hmacSha256(signingKey, stringToSign)).buffer as ArrayBuffer)

    const authorizationHeader =
      `AWS4-HMAC-SHA256 Credential=${accessKeyId}/${credentialScope}, ` +
      `SignedHeaders=${signedHeaders}, Signature=${signature}`

    const uploadRes = await fetch(endpoint, {
      method: 'PUT',
      headers: {
        'Content-Type': contentType,
        'x-amz-content-sha256': payloadHash,
        'x-amz-date': amzDate,
        Authorization: authorizationHeader
      },
      body: bytes as BodyInit
    })

    if (!uploadRes.ok) {
      const errText = await uploadRes.text()
      console.warn('[R2 Upload] Failed:', uploadRes.status, errText)
      return {
        success: true,
        storage: 'inline-fallback',
        url: body.imageBase64
      }
    }

    return {
      success: true,
      storage: 'cloudflare-r2',
      url: `${publicUrl}/${objectKey}`
    }
  } catch (err) {
    console.warn('[R2 Upload] Exception:', err)
    return {
      success: true,
      storage: 'inline-fallback',
      url: body.imageBase64
    }
  }
})
