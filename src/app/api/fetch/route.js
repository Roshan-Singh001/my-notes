import clientPromise from '@/lib/mongodb.js'

export async function GET(request){
    try{
        const dbClient = await clientPromise;
        const dataBase = await dbClient.db("my_notes");
        const notesCollection = dataBase.collection("notes");
        const notes = await notesCollection.find({}).toArray();
        if(notes.length === 0){
            return new Response("No notes found", {status: 200});
        }
        console.log("Fetched notes:", notes);
        return new Response(JSON.stringify(notes), {
            status: 200,
            headers: {
                'Content-Type': 'application/json'
            }
        });
    }
    catch(err){
        return new Response("Internal Server Error", {status: 500});
    }

}