import clientPromise from '@/lib/mongodb.js'

export async function POST(request){
    try{
        const dbClient = await clientPromise;
        const dataBase = await dbClient.db("my_notes");
        const notesCollection = dataBase.collection("notes");
        const newNote = await request.json();
        await notesCollection.insertOne(newNote);
        console.log("Inserted note:", newNote);

        return new Response("Note created successfully", {status: 201});
    }
    catch(err){
        console.error("Error inserting note:", err);
        return new Response("Internal Server Error", {status: 500});
    }

}