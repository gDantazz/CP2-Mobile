import { useEffect, useState } from "react";
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  ActivityIndicator,
  StyleSheet,
} from "react-native";
import { useRouter } from "expo-router";
import { logout } from "../src/services/authService";
import { subscribeToStudents, removeStudent } from "../src/services/studentService";
import { Student } from "../src/types";
import { showAlert, showConfirm } from "../src/utils/alerts";

export default function StudentsScreen() {
  const [students, setStudents] = useState<Student[]>([]);
  const [loading, setLoading] = useState(true);
  const router = useRouter();

  useEffect(() => {
    const unsubscribe = subscribeToStudents(
      (data) => {
        setStudents(data);
        setLoading(false);
      },
      (error) => {
        showAlert("Erro", error.message);
        setLoading(false);
      }
    );

    return unsubscribe;
  }, []);

  const handleLogout = async () => {
    try {
      await logout();
      router.replace("/");
    } catch (error: any) {
      showAlert("Erro", error.message);
    }
  };

  const handleRemoveStudent = (student: Student) => {
    showConfirm(
      "Confirmar remoção",
      `Tem certeza que deseja remover ${student.nome}?`,
      async () => {
        try {
          await removeStudent(student.id);
        } catch (error: any) {
          showAlert("Erro", error.message);
        }
      }
    );
  };

  const handleStudentPress = (student: Student) => {
    router.push({
      pathname: "/checkpoints",
      params: {
        id: student.id,
        nome: student.nome,
        cp1: student.cp1?.toString() ?? "",
        cp2: student.cp2?.toString() ?? "",
        cp3: student.cp3?.toString() ?? "",
      },
    });
  };

  const renderStudent = ({ item }: { item: Student }) => (
    <TouchableOpacity
      style={styles.studentCard}
      onPress={() => handleStudentPress(item)}
      activeOpacity={0.7}
    >
      <View style={styles.studentInfo}>
        <Text style={styles.studentName}>{item.nome}</Text>
        {item.media !== null && (
          <Text style={[
            styles.studentMedia,
            { color: item.media >= 6 ? "#4ecca3" : "#e94560" }
          ]}>
            Média: {item.media.toFixed(1)}
          </Text>
        )}
        {item.media === null && (
          <Text style={styles.studentNota}>Sem notas</Text>
        )}
      </View>
      <TouchableOpacity
        style={styles.removeButton}
        onPress={() => handleRemoveStudent(item)}
        activeOpacity={0.6}
      >
        <Text style={styles.removeButtonText}>✕</Text>
      </TouchableOpacity>
    </TouchableOpacity>
  );

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <View>
          <Text style={styles.headerTitle}>Alunos</Text>
          <Text style={styles.headerSubtitle}>
            {students.length} {students.length === 1 ? "aluno cadastrado" : "alunos cadastrados"}
          </Text>
        </View>
        <TouchableOpacity style={styles.logoutButton} onPress={handleLogout}>
          <Text style={styles.logoutText}>Sair</Text>
        </TouchableOpacity>
      </View>

      {/* Lista dos alunos */}
      {loading ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#e94560" />
        </View>
      ) : students.length === 0 ? (
        <View style={styles.emptyContainer}>
          <Text style={styles.emptyIcon}>📋</Text>
          <Text style={styles.emptyText}>Nenhum aluno cadastrado</Text>
          <Text style={styles.emptySubtext}>
            Toque no botão abaixo para cadastrar
          </Text>
        </View>
      ) : (
        <FlatList
          data={students}
          keyExtractor={(item) => item.id}
          renderItem={renderStudent}
          contentContainerStyle={styles.listContent}
          showsVerticalScrollIndicator={false}
        />
      )}

      {/* Botão de cadastrar */}
      <TouchableOpacity
        style={styles.addButton}
        onPress={() => router.push("/register")}
        activeOpacity={0.8}
      >
        <Text style={styles.addButtonText}>+ Cadastrar Aluno</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#1a1a2e",
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingTop: 60,
    paddingHorizontal: 24,
    paddingBottom: 20,
    backgroundColor: "#16213e",
    borderBottomLeftRadius: 24,
    borderBottomRightRadius: 24,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 8,
  },
  headerTitle: {
    fontSize: 28,
    fontWeight: "800",
    color: "#fff",
  },
  headerSubtitle: {
    fontSize: 13,
    color: "#8a8a9a",
    marginTop: 2,
  },
  logoutButton: {
    backgroundColor: "rgba(233, 69, 96, 0.15)",
    paddingHorizontal: 18,
    paddingVertical: 10,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "rgba(233, 69, 96, 0.3)",
  },
  logoutText: {
    color: "#e94560",
    fontWeight: "700",
    fontSize: 14,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  emptyContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: 40,
  },
  emptyIcon: {
    fontSize: 64,
    marginBottom: 16,
  },
  emptyText: {
    fontSize: 18,
    fontWeight: "600",
    color: "#fff",
    textAlign: "center",
  },
  emptySubtext: {
    fontSize: 14,
    color: "#8a8a9a",
    textAlign: "center",
    marginTop: 8,
  },
  listContent: {
    padding: 16,
    paddingBottom: 100,
  },
  studentCard: {
    backgroundColor: "#16213e",
    borderRadius: 16,
    padding: 18,
    marginBottom: 12,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    borderWidth: 1,
    borderColor: "#1a3a5c",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  studentInfo: {
    flex: 1,
  },
  studentName: {
    fontSize: 17,
    fontWeight: "700",
    color: "#fff",
  },
  studentMedia: {
    fontSize: 13,
    fontWeight: "600",
    marginTop: 4,
  },
  studentNota: {
    fontSize: 13,
    color: "#8a8a9a",
    marginTop: 4,
    fontStyle: "italic",
  },
  removeButton: {
    backgroundColor: "rgba(233, 69, 96, 0.15)",
    width: 40,
    height: 40,
    borderRadius: 12,
    justifyContent: "center",
    alignItems: "center",
    marginLeft: 12,
    borderWidth: 1,
    borderColor: "rgba(233, 69, 96, 0.3)",
  },
  removeButtonText: {
    color: "#e94560",
    fontSize: 16,
    fontWeight: "700",
  },
  addButton: {
    position: "absolute",
    bottom: 30,
    left: 24,
    right: 24,
    backgroundColor: "#e94560",
    borderRadius: 16,
    paddingVertical: 18,
    alignItems: "center",
    shadowColor: "#e94560",
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.35,
    shadowRadius: 12,
    elevation: 8,
  },
  addButtonText: {
    color: "#fff",
    fontSize: 17,
    fontWeight: "700",
    letterSpacing: 0.5,
  },
});
