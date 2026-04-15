import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  onSnapshot,
  orderBy,
  query,
  updateDoc,
} from "firebase/firestore";
import { db } from "../config/firebase";
import { Student } from "../types";

const COLLECTION_NAME = "alunos";

/*
 Escuta mudanças na coleção de alunos em tempo real.
 Retorna uma função para cancelar o listener.
 */
export function subscribeToStudents(
  callback: (students: Student[]) => void,
  onError: (error: Error) => void,
): () => void {
  const q = query(collection(db, COLLECTION_NAME), orderBy("nome", "asc"));

  return onSnapshot(
    q,
    (snapshot) => {
      const students: Student[] = snapshot.docs.map((doc) => ({
        id: doc.id,
        nome: doc.data().nome ?? "",
        cp1: doc.data().cp1 ?? null,
        cp2: doc.data().cp2 ?? null,
        cp3: doc.data().cp3 ?? null,
        media: doc.data().media ?? null,
      }));
      callback(students);
    },
    (error) => {
      console.error("Erro ao carregar alunos:", error);
      onError(new Error(`Erro ao carregar alunos: ${error.message}`));
    },
  );
}

/*
 Adiciona um novo aluno ao Firestore.
 */
export async function addStudent(nome: string): Promise<void> {
  if (!nome.trim()) {
    throw new Error("Digite o nome do aluno.");
  }

  try {
    await addDoc(collection(db, COLLECTION_NAME), {
      nome: nome.trim(),
      cp1: null,
      cp2: null,
      cp3: null,
      media: null,
    });
  } catch (error: any) {
    console.error("Erro ao cadastrar aluno:", error);
    throw new Error(`Erro ao cadastrar aluno: ${error.message}`);
  }
}

/*
 Remove um aluno do Firestore.
 */
export async function removeStudent(id: string): Promise<void> {
  try {
    await deleteDoc(doc(db, COLLECTION_NAME, id));
  } catch (error: any) {
    console.error("Erro ao remover aluno:", error);
    throw new Error(`Erro ao remover aluno: ${error.message}`);
  }
}

/*
 Atualiza as notas e média de um aluno no Firestore.
 */
export async function updateGrades(
  id: string,
  cp1: number,
  cp2: number,
  cp3: number,
  media: number,
): Promise<void> {
  try {
    await updateDoc(doc(db, COLLECTION_NAME, id), {
      cp1,
      cp2,
      cp3,
      media,
    });
  } catch (error: any) {
    console.error("Erro ao salvar notas:", error);
    throw new Error(`Erro ao salvar notas: ${error.message}`);
  }
}
