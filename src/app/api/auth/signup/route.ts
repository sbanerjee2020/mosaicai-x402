import { NextResponse } from 'next/server';
import dbConnect, { User } from '@/lib/mongodb';
import { hashPassword, createSessionToken } from '@/lib/auth';
import { cookies } from 'next/headers';

export async function POST(req: Request) {
    try {
        const { email, password, firstName, lastName } = await req.json();

        if (!email || !password || !firstName || !lastName) {
            return NextResponse.json({ error: 'Missing required fields' }, { status: 400 });
        }

        await dbConnect();

        // Check for existing user
        const existingUser = await User.findOne({ email });
        if (existingUser) {
            return NextResponse.json({ error: 'User already exists' }, { status: 409 });
        }

        const passwordHash = await hashPassword(password);

        // Create new user with 20 credits
        const newUser = await User.create({
            email,
            passwordHash,
            firstName,
            lastName,
            credits: 20,
            onboardingCompleted: false, // Explicitly set false to trigger onboarding flow if needed
            plan: 'starter'
        });

        // Create Session
        const token = await createSessionToken({
            userId: newUser._id.toString(),
            email: newUser.email,
            role: 'user'
        });

        const cookieStore = await cookies();
        cookieStore.set('session_token', token, {
            httpOnly: true,
            secure: process.env.NODE_ENV === 'production',
            sameSite: 'lax',
            path: '/',
            maxAge: 60 * 60 * 24 * 7 // 7 days
        });

        return NextResponse.json({
            user: {
                id: newUser._id,
                email: newUser.email,
                firstName: newUser.firstName,
                lastName: newUser.lastName,
                credits: newUser.credits
            }
        });

    } catch (error) {
        console.error('Signup error:', error);
        return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
    }
}
