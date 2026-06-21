/**
 * API Testing Suite for Disaster Management Backend
 * 
 * To run these tests:
 * 1. npm install --save-dev jest supertest
 * 2. Add "test": "jest" to package.json scripts
 * 3. npm test
 */

const request = require('supertest');
const express = require('express');

// Mock the dependencies to avoid hitting the actual database during unit tests
jest.mock('../database/db', () => ({
    execute: jest.fn(),
    query: jest.fn()
}));

const app = express();
app.use(express.json());
// Import routes (simplified for testing example)
app.use('/api/disasters', require('../routes/disaster.routes'));
app.use('/api/volunteers', require('../routes/volunteer.routes'));

// Mock JWT Token for Admin
const adminToken = 'mock_admin_token';
jest.mock('jsonwebtoken', () => ({
    verify: (token, secret, cb) => cb(null, { user_id: 1, roles: ['Admin'] })
}));

describe('Backend API Validation and Error Handling', () => {

    describe('Disasters API', () => {
        it('should return 401 if no token provided', async () => {
            const res = await request(app).post('/api/disasters').send({ name: 'Test' });
            expect(res.statusCode).toEqual(401);
            expect(res.body.error).toMatch(/Access denied/);
        });

        it('should allow Admin to create a disaster', async () => {
            const res = await request(app)
                .post('/api/disasters')
                .set('Authorization', `Bearer ${adminToken}`)
                .send({
                    name: 'API Test Disaster',
                    type: 'Flood',
                    location: 'Test City',
                    severity: 'High',
                    start_date: '2026-06-21'
                });
            
            // Assuming successful mock DB response returns 200 or 201
            expect([200, 201]).toContain(res.statusCode);
        });
    });

    describe('Volunteers API', () => {
        it('should validate status string', async () => {
            const res = await request(app)
                .put('/api/volunteers/1/status')
                .set('Authorization', `Bearer ${adminToken}`)
                .send({ status: 'SuperBusy' }); // Invalid status
            
            expect(res.statusCode).toEqual(400);
            expect(res.body.error).toEqual('Invalid status');
        });

        it('should accept valid status', async () => {
            const res = await request(app)
                .put('/api/volunteers/1/status')
                .set('Authorization', `Bearer ${adminToken}`)
                .send({ status: 'Busy' }); // Valid status
            
            expect(res.statusCode).toEqual(200);
        });
    });
});
