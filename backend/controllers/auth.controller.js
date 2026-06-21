const authService = require('../services/auth.service');

class AuthController {
    async login(req, res) {
        try {
            const { username, password } = req.body;
            if (!username || !password) {
                return res.status(400).json({ error: 'Username and password are required' });
            }

            const result = await authService.login(username, password);
            res.json(result);
        } catch (error) {
            res.status(401).json({ error: error.message });
        }
    }

    async logout(req, res) {
        // Since JWT is stateless, actual logout is usually handled client-side by deleting the token.
        // We can just return success here.
        res.json({ message: 'Logged out successfully' });
    }
}

module.exports = new AuthController();
