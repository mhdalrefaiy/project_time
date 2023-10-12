import { connectDataBase, getComments, insertDocument } from "@/helpers/db-util";

async function handler(req, res) {
  const eventId = req.query.eventId;
  let client;
  try {
    client = await connectDataBase();
  } catch (error) {
    res.status(500).json({ message: "Connection to database failed!" });
    return;
  }
  if (req.method === "POST") {
    const { email, name, text } = req.body;

    if (
      !email.includes("@") ||
      !name ||
      name.trim === "" ||
      !text ||
      text.trim === ""
    ) {
      res.status(422).json({ message: "Invalid input" });
      client.close();
      return;
    }    
    
    const newComment = {
      // id: new Date().toISOString(),
      eventId,
      email,
      name,
      text,
    };
    
    // const db = client.db();
    // const result = await db.collection("comments").insertOne(newComment);

    // console.log(result);
    let result;
    try {
      result = await insertDocument(client, "comments", newComment);
      newComment._id = result.insertedId;
  
      res.status(201).json({ message: "Added Comment", comment: newComment });
    } catch (error) {
      res.status(500).json({ message: "Inserting comment failed." });
    }
  }

  if (req.method === "GET") {
    // const dummyList = [
    //   { id: "c1", name: "mohamad", text: "The first comment!" },
    //   { id: "c2", name: "manuel", text: "The second comment!" },
    // ];
    try {
      const documents = await getComments(client, 'comments',{_id: -1})
      console.log(documents.filter((item) => item.eventId ===  'e2' ));
      res.status(200).json({ comments: documents.filter((item) => item.eventId ===  'e2' ) });
    } catch(error) {
      res.status(500).json({ message: 'Getting comments Failed.' })
    }
  }
  client.close();
}

export default handler;
