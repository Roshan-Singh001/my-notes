import { cookies } from "next/headers";
import jwt from "jsonwebtoken";
import bcrypt from "bcrypt";
import clientPromise from "@/lib/mongodb";

export async function POST(request) {
    try {
        const cookie = cookies();
        const dbClient = await clientPromise;
        const db = await dbClient.db("my_notes");
        const userCollect = db.collection("users");
        const JWT_SECRET = process.env.JWT_SECRET;

        const { username, email, password } = await request.json();

        const user = await userCollect.findOne({ email: email, user: username });

        if (!user) {
            return new Response("Invalid username or email", { status: 401 });
        }

        const passwordMatch = await bcrypt.compare(password, user.password);
        if (!passwordMatch) {
            return new Response("Invalid password", { status: 401 });
        }

        const token = jwt.sign(
            {   userId: user._id,
                username: user.user, 
                email: user.email }, 
                JWT_SECRET, 
                { expiresIn: "7d" });

        cookie().set("token", token, {
            httpOnly: true,
            secure: false,
            sameSite: "strict",
            maxAge: 60 * 60 * 24 * 7, // 7 days
            path: "/",
        });

        return Response.json({ message: "Login successful" });
    } catch (error) {
        console.error("Error during login:", error);
        return new Response("Internal Server Error", {status: 500});

    }
}