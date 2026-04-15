import { useState, useEffect } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ActivityIndicator,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
} from "react-native";
import { useRouter, useLocalSearchParams } from "expo-router";
import { updateGrades } from "../src/services/studentService";
import { calcularMedia, isNotaValida } from "../src/utils/gradeCalculator";
import { showAlert } from "../src/utils/alerts";

export default function CheckPointsScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<{
    id: string;
    nome: string;
    cp1: string;
    cp2: string;
    cp3: string;
  }>();

  const [cp1, setCp1] = useState(params.cp1 || "");
  const [cp2, setCp2] = useState(params.cp2 || "");
  const [cp3, setCp3] = useState(params.cp3 || "");
  const [media, setMedia] = useState<number | null>(null);
  const [loading, setLoading] = useState(false);

  // Recalcula a média sempre que as notas mudam
  useEffect(() => {
    const n1 = cp1 ? parseFloat(cp1) : null;
    const n2 = cp2 ? parseFloat(cp2) : null;
    const n3 = cp3 ? parseFloat(cp3) : null;

    if (n1 !== null && n2 !== null && n3 !== null) {
      if (!isNaN(n1) && !isNaN(n2) && !isNaN(n3)) {
        setMedia(calcularMedia(n1, n2, n3));
        return;
      }
    }
    setMedia(null);
  }, [cp1, cp2, cp3]);

  const handleSave = async () => {
    // Validação das notas (todas devem ser preenchidas)
    if (!cp1.trim() || !cp2.trim() || !cp3.trim()) {
      showAlert("Erro", "Preencha todas as notas.");
      return;
    }

    const n1 = parseFloat(cp1);
    const n2 = parseFloat(cp2);
    const n3 = parseFloat(cp3);

    // Validação das notas (devem ser números válidos)
    if (isNaN(n1) || isNaN(n2) || isNaN(n3)) {
      showAlert("Erro", "As notas devem ser valores numéricos.");
      return;
    }

    // Validação das notas (devem estar entre 0 e 10)
    if (!isNotaValida(n1) || !isNotaValida(n2) || !isNotaValida(n3)) {
      showAlert("Erro", "As notas devem estar entre 0 e 10.");
      return;
    }

    const mediaCalculada = calcularMedia(n1, n2, n3);
    if (mediaCalculada === null) {
      showAlert("Erro", "Erro ao calcular a média.");
      return;
    }

    setLoading(true);
    try {
      await updateGrades(params.id!, n1, n2, n3, mediaCalculada);
      showAlert("Sucesso", "Notas salvas com sucesso!", () => {
        router.back();
      });
    } catch (error: any) {
      showAlert("Erro", error.message);
    } finally {
      setLoading(false);
    }
  };

  // Identifica qual é a menor nota
  const getMenorNota = (): number | null => {
    const n1 = cp1 ? parseFloat(cp1) : null;
    const n2 = cp2 ? parseFloat(cp2) : null;
    const n3 = cp3 ? parseFloat(cp3) : null;
    if (n1 !== null && n2 !== null && n3 !== null && !isNaN(n1) && !isNaN(n2) && !isNaN(n3)) {
      const min = Math.min(n1, n2, n3);
      if (n1 === min) return 1;
      if (n2 === min) return 2;
      return 3;
    }
    return null;
  };

  const menorNota = getMenorNota();

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === "ios" ? "padding" : "height"}
    >
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity
          style={styles.backButton}
          onPress={() => router.back()}
          activeOpacity={0.7}
        >
          <Text style={styles.backButtonText}>←</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Check Points</Text>
        <View style={styles.headerSpacer} />
      </View>

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Nome do aluno */}
        <View style={styles.studentBadge}>
          <Text style={styles.studentName}>{params.nome}</Text>
        </View>

        {/* Card de notas */}
        <View style={styles.card}>
          {/* CP1 */}
          <View style={styles.inputContainer}>
            <View style={styles.labelRow}>
              <Text style={styles.label}>CP1</Text>
              {menorNota === 1 && (
                <Text style={styles.menorTag}>menor nota (descartada)</Text>
              )}
            </View>
            <TextInput
              style={[
                styles.input,
                menorNota === 1 && styles.inputDescartada,
              ]}
              placeholder="Digite CP1"
              placeholderTextColor="#666"
              value={cp1}
              onChangeText={setCp1}
              keyboardType="decimal-pad"
              editable={!loading}
            />
          </View>

          {/* CP2 */}
          <View style={styles.inputContainer}>
            <View style={styles.labelRow}>
              <Text style={styles.label}>CP2</Text>
              {menorNota === 2 && (
                <Text style={styles.menorTag}>menor nota (descartada)</Text>
              )}
            </View>
            <TextInput
              style={[
                styles.input,
                menorNota === 2 && styles.inputDescartada,
              ]}
              placeholder="Digite CP2"
              placeholderTextColor="#666"
              value={cp2}
              onChangeText={setCp2}
              keyboardType="decimal-pad"
              editable={!loading}
            />
          </View>

          {/* CP3 */}
          <View style={styles.inputContainer}>
            <View style={styles.labelRow}>
              <Text style={styles.label}>CP3</Text>
              {menorNota === 3 && (
                <Text style={styles.menorTag}>menor nota (descartada)</Text>
              )}
            </View>
            <TextInput
              style={[
                styles.input,
                menorNota === 3 && styles.inputDescartada,
              ]}
              placeholder="Digite CP3"
              placeholderTextColor="#666"
              value={cp3}
              onChangeText={setCp3}
              keyboardType="decimal-pad"
              editable={!loading}
            />
          </View>

          {/* Média */}
          <View style={styles.mediaContainer}>
            <Text style={styles.mediaLabel}>Média</Text>
            <Text
              style={[
                styles.mediaValue,
                media !== null && {
                  color: media >= 6 ? "#4ecca3" : "#e94560",
                },
              ]}
            >
              {media !== null ? media.toFixed(1) : "—"}
            </Text>
            {media !== null && (
              <Text style={styles.mediaInfo}>
                (menor nota descartada)
              </Text>
            )}
          </View>

          {/* Botão Salvar */}
          <TouchableOpacity
            style={[styles.button, loading && styles.buttonDisabled]}
            onPress={handleSave}
            disabled={loading}
            activeOpacity={0.8}
          >
            {loading ? (
              <ActivityIndicator color="#fff" />
            ) : (
              <Text style={styles.buttonText}>Salvar</Text>
            )}
          </TouchableOpacity>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#1a1a2e",
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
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
  backButton: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: "rgba(255,255,255,0.1)",
    justifyContent: "center",
    alignItems: "center",
  },
  backButtonText: {
    color: "#fff",
    fontSize: 22,
    fontWeight: "700",
  },
  headerTitle: {
    fontSize: 22,
    fontWeight: "800",
    color: "#fff",
  },
  headerSpacer: {
    width: 40,
  },
  scrollContent: {
    padding: 24,
    paddingBottom: 40,
  },
  studentBadge: {
    backgroundColor: "#0f3460",
    borderRadius: 12,
    paddingVertical: 12,
    paddingHorizontal: 20,
    alignSelf: "center",
    marginBottom: 24,
    borderWidth: 1,
    borderColor: "#1a4a7a",
  },
  studentName: {
    fontSize: 18,
    fontWeight: "700",
    color: "#fff",
    textAlign: "center",
  },
  card: {
    backgroundColor: "#16213e",
    borderRadius: 20,
    padding: 28,
    shadowColor: "#e94560",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 20,
    elevation: 8,
  },
  inputContainer: {
    marginBottom: 18,
  },
  labelRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 8,
  },
  label: {
    fontSize: 13,
    fontWeight: "600",
    color: "#8a8a9a",
    textTransform: "uppercase",
    letterSpacing: 1,
  },
  menorTag: {
    fontSize: 11,
    color: "#e94560",
    fontStyle: "italic",
  },
  input: {
    backgroundColor: "#0f3460",
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 14,
    fontSize: 16,
    color: "#fff",
    borderWidth: 1,
    borderColor: "#1a4a7a",
  },
  inputDescartada: {
    borderColor: "rgba(233, 69, 96, 0.4)",
    backgroundColor: "rgba(233, 69, 96, 0.08)",
  },
  mediaContainer: {
    alignItems: "center",
    paddingVertical: 20,
    marginBottom: 12,
    borderTopWidth: 1,
    borderTopColor: "rgba(255,255,255,0.08)",
  },
  mediaLabel: {
    fontSize: 14,
    fontWeight: "600",
    color: "#8a8a9a",
    textTransform: "uppercase",
    letterSpacing: 1,
    marginBottom: 8,
  },
  mediaValue: {
    fontSize: 42,
    fontWeight: "800",
    color: "#8a8a9a",
  },
  mediaInfo: {
    fontSize: 11,
    color: "#8a8a9a",
    marginTop: 4,
    fontStyle: "italic",
  },
  button: {
    backgroundColor: "#e94560",
    borderRadius: 12,
    paddingVertical: 16,
    alignItems: "center",
    shadowColor: "#e94560",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 4,
  },
  buttonDisabled: {
    opacity: 0.7,
  },
  buttonText: {
    color: "#fff",
    fontSize: 18,
    fontWeight: "700",
    letterSpacing: 0.5,
  },
});
