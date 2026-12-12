const express = require('express');
const app = express();
app.use(express.json());

const authenticate = (req: any, res: any, next: any) => {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
        return res.status(401).json({ error: 'Missing token' });
    }
    next();
};

const authorize = (roles: string[]) => (req: any, res: any, next: any) => {
    // Mock user for testing
    req.user = { role: 'USER' };
    if (!roles.includes(req.user.role)) {
        return res.status(403).json({ error: 'Unauthorized' });
    }
    next();
};

app.get('/api/admin', authenticate, authorize(['ADMIN']), (req: any, res: any) => res.status(200).send('Admin'));
app.get('/api/user', authenticate, authorize(['USER', 'ADMIN']), (req: any, res: any) => res.status(200).send('User'));

module.exports = app;
