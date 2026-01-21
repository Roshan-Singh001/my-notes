import clientPromise from "@/lib/mongodb";
import bcrypt from "bcrypt";

export async function POST(request) {
    try {
        const dbClient = await clientPromise;
        const db = await dbClient.db("my_notes");
        const userCollect = db.collection("users");
        const { email, username, password } = await request.json();

        const chkQuery = await userCollect.findOne({ email: email, user: username });
        if(chkQuery){
            return new Response("User already exists", { status: 409 });
        }

        const saltRounds = 10;
        const hashedPassword = await bcrypt.hash(password, saltRounds);

        await userCollect.insertOne({ email: email, user: username, password: hashedPassword, createdAt: new Date()});
        console.log("Inserted user:", { email: email, user: username });
        
        return new Response("User created successfully", {status: 201});
    } catch (error) {
        console.error("Error inserting user:", error);
        return new Response("Internal Server Error", {status: 500});
        
    }
}