import jwt from "jsonwebtoken";

export const register = (req, res) => {
    res.status(403).json({ message: 'Registration is closed' });
};

export const login = (req, res) => {
    try {
        const { email, password } = req.body;

        if (!email || !password) {
            return res.status(400).json({ message: 'Please provide both email and password' });
        }

        const normalizedEmail = email.toLowerCase().trim();

        // In a real application, you would check the database for the user
        if (normalizedEmail !== process.env.ADMIN_EMAIL || password !== process.env.ADMIN_PASSWORD) {
            return res.status(401).json({ message: 'Invalid credentials' });
        }

        const token = jwt.sign(
            { userId: 'admin', role: 'admin' },
            process.env.JWT_SECRET,
            { expiresIn: '1h' }
        );

        res.status(200).json({
            message: 'Login successful',
            token,
            user: {
                id: 'admin',
                name: 'Admin',
                email: process.env.ADMIN_EMAIL,
            },
        });
    } catch (error) {
        console.error('Login error:', error);
        res.status(500).json({ message: 'Server error' });
    }
};