import { firebaseConfig } from "./config.js";


firebase.initializeApp(firebaseConfig);
const db = firebase.firestore();


export async function addMessage(username, message) {
  await db.collection("chat").add({
    username,
    message,
    timestamp: firebase.firestore.FieldValue.serverTimestamp() // timestamp for the delay when user is typing and didn't send the overlap
  });
}


export function getMessage() {
  firebase.firestore().collection("chat").onSnapshot((snapshot) => {
    snapshot.docChanges().forEach((change) => {
      if (change.type === "added") {
        let pelement = document.createElement("p");
        pelement.setAttribute("id", change.doc.id);

        pelement.innerHTML = `${change.doc.data().username}: ${change.doc.data().message} `;

        // Delete button
        let deleteBtn = document.createElement("button");
        deleteBtn.innerText = "Delete";
        deleteBtn.onclick = () => deleteMessage(change.doc.id);
        pelement.appendChild(deleteBtn);

        // Update button
      let updateBtn = document.createElement("button");
      updateBtn.innerText = "Update";
      updateBtn.onclick = () => {
        let getpara = document.getElementById(change.doc.id).innerText;
        let docId = change.doc.id;

        let [oldname , oldmsg ] = getpara.split(":");
        console.log(oldname , oldmsg);
        document.getElementById("user-name").value = oldname;
        document.getElementById("user-msg").value = oldmsg;
        console.log(docId);

        if(docId) {
            // update version
            updateMessage(docId);
        } else {
            alert("No such document exists");
        }
      };
      pelement.appendChild(updateBtn);
      
        // Append the message element to the messages container
        document.getElementById("messages").appendChild(pelement);
      }
    });
  });
}
 
// Delete one message
export function deleteMessage(id) {
  db.collection("chat").doc(id).delete()
    .then(() => {
        document.getElementById(id).remove();
      console.log(`Message with ID ${id} deleted successfully ✅`);
    })
    .catch(error => {
      console.error("Error deleting message: ", error);
    });
}


//   Update message
export function updateMessage(id) {
  const newMsg = prompt("Enter new message:");
  if (newMsg) {
    db.collection("chat").doc(id).update({ message: newMsg });
  }
}

