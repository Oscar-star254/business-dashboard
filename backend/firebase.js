import { query, where, getDocs, collection } from "firebase/firestore";

const q = query(
  collection(db,"businesses"),
  where("owner","==",user.uid)
);

const snapshot = await getDocs(q);
