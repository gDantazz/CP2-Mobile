import {
  onAuthStateChanged as firebaseOnAuthStateChanged,
  signInWithEmailAndPassword,
  signOut,
  User,
} from "firebase/auth";
import { auth } from "../config/firebase";

/*
  Realiza login com email e senha via Firebase Auth.
  Retorna o usuário autenticado ou lança erro com mensagem tratada.
 */
export async function login(email: string, password: string): Promise<User> {
  if (!email.trim() || !password.trim()) {
    throw new Error("Preencha todos os campos.");
  }

  try {
    const userCredential = await signInWithEmailAndPassword(
      auth,
      email,
      password,
    );
    return userCredential.user;
  } catch (error: any) {
    console.error("Erro no login:", error);
    // Tratamento de erros
    switch (error.code) {
      case "auth/invalid-email":
        throw new Error("Email inválido.");
      case "auth/user-disabled":
        throw new Error("Esta conta foi desativada.");
      case "auth/user-not-found":
        throw new Error("Usuário não encontrado.");
      case "auth/wrong-password":
        throw new Error("Senha incorreta.");
      case "auth/invalid-credential":
        throw new Error("Usuário não encontrado ou senha incorreta.");
      case "auth/too-many-requests":
        throw new Error("Muitas tentativas. Tente novamente mais tarde.");
      case "auth/network-request-failed":
        throw new Error("Erro de conexão. Verifique sua internet.");
      default:
        throw new Error(`Erro ao fazer login: ${error.message}`);
    }
  }
}

/*
  logout do usuário atual.
 */
export async function logout(): Promise<void> {
  try {
    await signOut(auth);
  } catch (error: any) {
    console.error("Erro no logout:", error);
    throw new Error(`Erro ao fazer logout: ${error.message}`);
  }
}

/*
 Listener para mudanças no estado de autenticação.
 Retorna uma função para cancelar o listener.
 */
export function onAuthStateChanged(
  callback: (user: User | null) => void,
): () => void {
  return firebaseOnAuthStateChanged(auth, callback);
}
