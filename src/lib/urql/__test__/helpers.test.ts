import crypto from 'crypto'
import {
    getAdminToken,
    getBlvdAdminEndpoint,
    getBlvdClientEndpoint,
    getClientToken,
} from '../_helpers'

// Mocking the environment variables
jest.mock('crypto', () => ({
    createHmac: jest.fn(() => ({
        update: jest.fn().mockReturnThis(),
        digest: jest.fn().mockReturnValue('mocked-signature'),
    })),
}))

describe('Authentication and Endpoint Functions', () => {
    beforeAll(() => {
        // Set the environment variable for the endpoint
        process.env.NEXT_PUBLIC_BLVD_ENDPOINT = 'https://api.example.com'
    })

    describe('getClientToken', () => {
        test('should generate a client token with Basic authentication', () => {
            const apiKey = 'test-api-key'
            const expectedToken = `Basic ${Buffer.from(`${apiKey}:`).toString('base64')}`

            const result = getClientToken(apiKey)

            expect(result).toBe(expectedToken)
        })
    })

    describe('getAdminToken', () => {
        test('should generate an admin token with Basic authentication', () => {
            const businessId = '12345'
            const apiKey = 'test-api-key'
            const secretKey = 'secret-key'

            // Mock current time to control the timestamp used in the token generation
            const currentTimestamp = 1625097600 // Example timestamp
            jest.spyOn(Date, 'now').mockReturnValue(currentTimestamp * 1000) // Convert to ms

            const expectedSignature = 'mocked-signature'
            const expectedToken = `${expectedSignature}blvd-admin-v1123451625097600`

            const expectedHttpBasicPayload = `${apiKey}:${expectedToken}`
            const expectedHttpBasicCredentials = Buffer.from(
                expectedHttpBasicPayload
            ).toString('base64')
            const expectedResult = `Basic ${expectedHttpBasicCredentials}`

            const result = getAdminToken(businessId, apiKey, secretKey)

            expect(result).toBe(expectedResult)

            // Verify the HMAC and base64 encoding calls
            expect(crypto.createHmac).toHaveBeenCalledWith(
                'sha256',
                expect.any(Buffer)
            )
        })
    })

    describe('getBlvdClientEndpoint', () => {
        test('should return the correct client endpoint', () => {
            const expectedEndpoint = `https://api.example.com/${process.env.NEXT_PUBLIC_BLVD_BUSINESS_ID}/client`

            const result = getBlvdClientEndpoint()

            expect(result).toBe(expectedEndpoint)
        })
    })

    describe('getBlvdAdminEndpoint', () => {
        test('should return the correct admin endpoint', () => {
            const expectedEndpoint = `https://api.example.com/${process.env.NEXT_PUBLIC_BLVD_BUSINESS_ID}/admin`

            const result = getBlvdAdminEndpoint()

            expect(result).toBe(expectedEndpoint)
        })
    })

    afterAll(() => {
        // Clean up mocks and environment variables
        jest.restoreAllMocks()
        delete process.env.NEXT_PUBLIC_BLVD_ENDPOINT
    })
})
