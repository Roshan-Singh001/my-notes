import clientPromise from '@/lib/mongodb.js'

export async function DELETE(request){
    try{
        const dbClient = await clientPromise;
        const dataBase = await dbClient.db("my_notes");
        const notesCollection = dataBase.collection("notes");
        const id = await request.json();
        await notesCollection.deleteOne({ id });
        console.log("Deleted note:", id);

        return new Response("Note deleted successfully", {status: 201});
    }
    catch(err){
        console.error("Error deleting note:", err);
        return new Response("Internal Server Error", {status: 500});
    }

}