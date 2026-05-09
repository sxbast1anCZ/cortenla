import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  Switch,
  TouchableOpacity,
  StyleSheet,
  NativeModules,
  Alert,
  ActivityIndicator,
  SafeAreaView,
  AppState,
} from 'react-native';
import { StatusBar } from 'expo-status-bar';

const { CallFilterModule } = NativeModules;

export default function App() {
  const [loading, setLoading] = useState(true);
  const [hasRole, setHasRole] = useState(false);
  const [block80x, setBlock80x] = useState(false);
  const [block600, setBlock600] = useState(false);

  const loadState = useCallback(async () => {
    const [role, settings] = await Promise.all([
      CallFilterModule.hasScreeningRole(),
      CallFilterModule.getSettings(),
    ]);
    setHasRole(role);
    setBlock80x(settings.block80x);
    setBlock600(settings.block600);
    setLoading(false);
  }, []);

  useEffect(() => {
    loadState();
  }, [loadState]);

  useEffect(() => {
    const sub = AppState.addEventListener('change', state => {
      if (state === 'active') loadState();
    });
    return () => sub.remove();
  }, [loadState]);

  async function handleRequestRole() {
    try {
      const granted = await CallFilterModule.requestScreeningRole();
      setHasRole(granted);
      if (!granted) {
        Alert.alert(
          'Permiso requerido',
          'Sin este permiso Córtenla no puede filtrar llamadas.',
        );
      }
    } catch (e) {
      Alert.alert('Error', e.message);
    }
  }

  async function handleToggle80x(value) {
    setBlock80x(value);
    await CallFilterModule.setBlock80x(value);
  }

  async function handleToggle600(value) {
    setBlock600(value);
    await CallFilterModule.setBlock600(value);
  }

  if (loading) {
    return (
      <SafeAreaView style={styles.center}>
        <ActivityIndicator size="large" color="#2563eb" />
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar style="dark" />

      <View style={styles.header}>
        <Text style={styles.title}>Córtenla</Text>
        <Text style={styles.subtitle}>Bloqueo de llamadas comerciales en Chile</Text>
      </View>

      {!hasRole ? (
        <View style={styles.card}>
          <Text style={styles.cardTitle}>Activar filtro</Text>
          <Text style={styles.cardText}>
            Córtenla necesita ser configurada como servicio de filtrado de llamadas.
            Solo filtra los números que tú elijas — no accede a tus contactos ni historial.
          </Text>
          <TouchableOpacity style={styles.button} onPress={handleRequestRole}>
            <Text style={styles.buttonText}>Activar filtro de llamadas</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <View style={styles.card}>
          <View style={styles.statusRow}>
            <View style={styles.dot} />
            <Text style={styles.statusText}>Servicio activo</Text>
          </View>

          <ToggleRow
            title="Números 800"
            desc="Telemarketing no relacionado a ti (80x)"
            value={block80x}
            onValueChange={handleToggle80x}
          />

          <View style={styles.divider} />

          <ToggleRow
            title="Números 600"
            desc="Empresas con contrato activo contigo"
            value={block600}
            onValueChange={handleToggle600}
          />
        </View>
      )}
    </SafeAreaView>
  );
}

function ToggleRow({ title, desc, value, onValueChange }) {
  return (
    <View style={styles.row}>
      <View style={styles.rowText}>
        <Text style={styles.rowTitle}>{title}</Text>
        <Text style={styles.rowDesc}>{desc}</Text>
      </View>
      <Switch
        value={value}
        onValueChange={onValueChange}
        trackColor={{ false: '#e5e7eb', true: '#93c5fd' }}
        thumbColor={value ? '#2563eb' : '#9ca3af'}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f3f4f6',
    padding: 20,
  },
  center: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#f3f4f6',
  },
  header: {
    marginTop: 24,
    marginBottom: 28,
  },
  title: {
    fontSize: 34,
    fontWeight: '800',
    color: '#111827',
    letterSpacing: -0.5,
  },
  subtitle: {
    fontSize: 15,
    color: '#6b7280',
    marginTop: 4,
  },
  card: {
    backgroundColor: '#ffffff',
    borderRadius: 20,
    padding: 24,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 12,
    elevation: 4,
  },
  statusRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 24,
  },
  dot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#22c55e',
    marginRight: 8,
  },
  statusText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#22c55e',
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 6,
  },
  rowText: {
    flex: 1,
    marginRight: 16,
  },
  rowTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#111827',
  },
  rowDesc: {
    fontSize: 13,
    color: '#9ca3af',
    marginTop: 2,
  },
  divider: {
    height: 1,
    backgroundColor: '#f3f4f6',
    marginVertical: 12,
  },
  cardTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#111827',
    marginBottom: 12,
  },
  cardText: {
    fontSize: 14,
    color: '#6b7280',
    lineHeight: 22,
    marginBottom: 24,
  },
  button: {
    backgroundColor: '#2563eb',
    paddingVertical: 16,
    borderRadius: 14,
    alignItems: 'center',
  },
  buttonText: {
    color: '#ffffff',
    fontSize: 16,
    fontWeight: '700',
  },
});
