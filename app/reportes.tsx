import { Picker } from '@react-native-picker/picker';
import { collection, getDocs, getFirestore } from 'firebase/firestore';
import React, { useEffect, useState } from 'react';
import {
  Dimensions,
  FlatList,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View
} from 'react-native';
import Graficas from './graficas';

const screenWidth = Math.min(Dimensions.get('window').width - 40, 500);

const monthNames = [
  'Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio',
  'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre'
];

function getWeekOfMonth(date: Date) {
  const day = date.getDate();
  if (day <= 7) return 0;
  if (day <= 14) return 1;
  if (day <= 21) return 2;
  return 3;
}

function getDistinctYears(ingresos: any[], egresos: any[]) {
  const years = new Set<number>();
  [...ingresos, ...egresos].forEach(item => {
    if (item.fecha) {
      const d = new Date(item.fecha.seconds ? item.fecha.seconds * 1000 : item.fecha);
      years.add(d.getFullYear());
    }
  });
  return Array.from(years).sort((a, b) => a - b);
}

const BUTTONS = [
  { key: 'ingreso', label: 'Ingresos', color: '#388e3c' },
  { key: 'egreso', label: 'Egresos', color: '#d32f2f' },
  { key: 'utilidad', label: 'Utilidad', color: '#fbc02d' },
];

const ITEMS_PER_PAGE = 10;

const ReporteScreen = () => {
  const [ingresos, setIngresos] = useState<any[]>([]);
  const [egresos, setEgresos] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedMonth, setSelectedMonth] = useState<number>(new Date().getMonth());
  const [selectedYear, setSelectedYear] = useState<number>(new Date().getFullYear());
  const [activeTab, setActiveTab] = useState<string>('ingreso');
  const [usernameFilter, setUsernameFilter] = useState<string>('');
  const [categoriaFilter, setCategoriaFilter] = useState<string>('todas');
  const [page, setPage] = useState<number>(1);

  useEffect(() => {
    const fetchData = async () => {
      const db = getFirestore();
      const [ingresosSnap, egresosSnap] = await Promise.all([
        getDocs(collection(db, 'ingresos')),
        getDocs(collection(db, 'egresos'))
      ]);
      setIngresos(ingresosSnap.docs.map(doc => doc.data()));
      setEgresos(egresosSnap.docs.map(doc => doc.data()));
      setLoading(false);
    };
    fetchData();
  }, []);

  const allUsernames = Array.from(new Set([
    ...ingresos.map(i => i.username).filter(Boolean),
    ...egresos.map(e => e.username).filter(Boolean)
  ]));

  const allCategorias = Array.from(new Set(
    egresos.map(e => (e.categoria || '').trim()).filter(c => c !== '')
  ));

  const filteredIngresos = ingresos.filter(i =>
    (!usernameFilter || i.username === usernameFilter) &&
    (new Date(i.fecha.seconds ? i.fecha.seconds * 1000 : i.fecha).getFullYear() === selectedYear) &&
    (new Date(i.fecha.seconds ? i.fecha.seconds * 1000 : i.fecha).getMonth() === selectedMonth)
  );

  const filteredEgresos = egresos.filter(e =>
    (!usernameFilter || e.username === usernameFilter) &&
    (categoriaFilter === 'todas' || e.categoria === categoriaFilter) &&
    (new Date(e.fecha.seconds ? e.fecha.seconds * 1000 : e.fecha).getFullYear() === selectedYear) &&
    (new Date(e.fecha.seconds ? e.fecha.seconds * 1000 : e.fecha).getMonth() === selectedMonth)
  );

  const ingresosPorSemana = [0, 0, 0, 0];
  filteredIngresos.forEach(item => {
    const fecha = new Date(item.fecha.seconds ? item.fecha.seconds * 1000 : item.fecha);
    const semana = getWeekOfMonth(fecha);
    ingresosPorSemana[semana] += item.monto_total || 0;
  });

  const egresosPorSemana = [0, 0, 0, 0];
  filteredEgresos.forEach(item => {
    const fecha = new Date(item.fecha.seconds ? item.fecha.seconds * 1000 : item.fecha);
    const semana = getWeekOfMonth(fecha);
    egresosPorSemana[semana] += item.monto || 0;
  });

  const utilidadPorSemana = ingresosPorSemana.map((ing, idx) => ing - egresosPorSemana[idx]);

  if (loading) {
    return (
      <View style={styles.centered}>
        <Text>Cargando datos...</Text>
      </View>
    );
  }

  const renderIngresoItem = ({ item }: { item: any }) => {
    const fecha = new Date(item.fecha.seconds ? item.fecha.seconds * 1000 : item.fecha);
    return (
      <View style={styles.listItem}>
        <Text style={styles.itemText}><Text style={styles.label}>Fecha:</Text> {fecha.toLocaleDateString()}</Text>
        <Text style={styles.itemText}><Text style={styles.label}>Usuario:</Text> {item.username || 'Sin usuario'}</Text>
        <Text style={styles.itemText}><Text style={styles.label}>Tipo:</Text> {item.tipo}</Text>
        <Text style={styles.itemText}><Text style={styles.label}>Monto:</Text> ${item.monto_total}</Text>
      </View>
    );
  };

  const renderEgresoItem = ({ item }: { item: any }) => {
    const fecha = new Date(item.fecha.seconds ? item.fecha.seconds * 1000 : item.fecha);
    return (
      <View style={styles.listItem}>
        <Text style={styles.itemText}><Text style={styles.label}>Fecha:</Text> {fecha.toLocaleDateString()}</Text>
        <Text style={styles.itemText}><Text style={styles.label}>Usuario:</Text> {item.username || 'Sin usuario'}</Text>
        <Text style={styles.itemText}><Text style={styles.label}>Categoría:</Text> {item.categoria}</Text>
        <Text style={styles.itemText}><Text style={styles.label}>Monto:</Text> ${item.monto}</Text>
      </View>
    );
  };

  const ingresosPaged = filteredIngresos.slice((page - 1) * ITEMS_PER_PAGE, page * ITEMS_PER_PAGE);
  const egresosPaged = filteredEgresos.slice((page - 1) * ITEMS_PER_PAGE, page * ITEMS_PER_PAGE);

  const totalPages = activeTab === 'ingreso'
    ? Math.max(1, Math.ceil(filteredIngresos.length / ITEMS_PER_PAGE))
    : Math.max(1, Math.ceil(filteredEgresos.length / ITEMS_PER_PAGE));

  const handleNextPage = () => setPage(p => Math.min(totalPages, p + 1));
  const handlePrevPage = () => setPage(p => Math.max(1, p - 1));

  const ListHeaderComponent = (
    <>
      <View style={styles.buttonRow}>
        {BUTTONS.map(btn => (
          <TouchableOpacity
            key={btn.key}
            style={[
              styles.mainButton,
              { backgroundColor: btn.color, opacity: activeTab === btn.key ? 1 : 0.7 }
            ]}
            onPress={() => { setActiveTab(btn.key); setPage(1); }}
          >
            <Text style={styles.buttonText}>{btn.label}</Text>
          </TouchableOpacity>
        ))}
      </View>
      <View style={styles.filterContainer}>
        <TextInput
          placeholder="Buscar por usuario..."
          value={usernameFilter}
          onChangeText={setUsernameFilter}
          style={styles.input}
        />
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', marginTop: 8 }}>
          {allUsernames.map(user => (
            <TouchableOpacity
              key={user}
              onPress={() => setUsernameFilter(user)}
              style={[
                styles.usernameButton,
                { backgroundColor: usernameFilter === user ? '#1976D2' : '#EEE' }
              ]}
            >
              <Text style={{
                color: usernameFilter === user ? '#FFF' : '#1565c0',
                fontWeight: 'bold'
              }}>{user}</Text>
            </TouchableOpacity>
          ))}
          {usernameFilter && (
            <TouchableOpacity onPress={() => setUsernameFilter('')} style={styles.usernameButton}>
              <Text style={{ color: '#d32f2f', fontWeight: 'bold' }}>Todos</Text>
            </TouchableOpacity>
          )}
        </View>
      </View>
      <View style={styles.selectorsRow}>
        <Picker
          selectedValue={selectedMonth}
          style={styles.picker}
          onValueChange={v => setSelectedMonth(Number(v))}
        >
          {monthNames.map((m, i) => <Picker.Item key={i} label={m} value={i} />)}
        </Picker>
        <Picker
          selectedValue={selectedYear}
          style={[styles.picker, { width: 110 }]}
          onValueChange={v => setSelectedYear(Number(v))}
        >
          {getDistinctYears(ingresos, egresos).map(y => <Picker.Item key={y} label={y.toString()} value={y} />)}
        </Picker>
      </View>
      {activeTab === 'egreso' && (
        <View style={styles.filterContainer}>
          <Text style={{ fontWeight: 'bold', marginBottom: 4, color: '#d32f2f' }}>Filtrar por categoría:</Text>
          <Picker
            selectedValue={categoriaFilter}
            style={{ height: 50, width: 200 }}
            onValueChange={value => setCategoriaFilter(value)}
          >
            <Picker.Item label="Todas" value="todas" />
            {allCategorias.map(c => (
              <Picker.Item key={c} label={c} value={c} />
            ))}
          </Picker>
        </View>
      )}
      <View style={{ marginVertical: 10 }} />
      {activeTab === 'ingreso' && (
        <Graficas tipo="ingreso" datosPorSemana={ingresosPorSemana} selectedMonth={selectedMonth} selectedYear={selectedYear} />
      )}
      {activeTab === 'egreso' && (
        <Graficas tipo="egreso" datosPorSemana={egresosPorSemana} selectedMonth={selectedMonth} selectedYear={selectedYear} />
      )}
    </>
  );

  if (activeTab === 'ingreso') {
    return (
      <FlatList
        data={ingresosPaged}
        renderItem={renderIngresoItem}
        keyExtractor={(_, i) => 'ing_' + i}
        ListHeaderComponent={ListHeaderComponent}
        ListEmptyComponent={<Text style={styles.emptyText}>No hay ingresos.</Text>}
        contentContainerStyle={{ paddingBottom: 60 }}
        ListFooterComponent={() =>
          totalPages > 1 &&
          <View style={styles.pagination}>
            <TouchableOpacity
              onPress={handlePrevPage}
              disabled={page === 1}
              style={[styles.pageButton, page === 1 && { opacity: 0.4 }]}
            >
              <Text style={styles.pageButtonText}>← Anterior</Text>
            </TouchableOpacity>
            <Text style={styles.pageText}>{page} / {totalPages}</Text>
            <TouchableOpacity
              onPress={handleNextPage}
              disabled={page === totalPages}
              style={[styles.pageButton, page === totalPages && { opacity: 0.4 }]}
            >
              <Text style={styles.pageButtonText}>Siguiente →</Text>
            </TouchableOpacity>
          </View>
        }
      />
    );
  }

  if (activeTab === 'egreso') {
    return (
      <FlatList
        data={egresosPaged}
        renderItem={renderEgresoItem}
        keyExtractor={(_, i) => 'egr_' + i}
        ListHeaderComponent={ListHeaderComponent}
        ListEmptyComponent={<Text style={styles.emptyText}>No hay egresos.</Text>}
        contentContainerStyle={{ paddingBottom: 60 }}
        ListFooterComponent={() =>
          totalPages > 1 &&
          <View style={styles.pagination}>
            <TouchableOpacity
              onPress={handlePrevPage}
              disabled={page === 1}
              style={[styles.pageButton, page === 1 && { opacity: 0.4 }]}
            >
              <Text style={styles.pageButtonText}>← Anterior</Text>
            </TouchableOpacity>
            <Text style={styles.pageText}>{page} / {totalPages}</Text>
            <TouchableOpacity
              onPress={handleNextPage}
              disabled={page === totalPages}
              style={[styles.pageButton, page === totalPages && { opacity: 0.4 }]}
            >
              <Text style={styles.pageButtonText}>Siguiente →</Text>
            </TouchableOpacity>
          </View>
        }
      />
    );
  }

  // Utilidad: ScrollView para que permita deslizar
  return (
    <ScrollView style={{ flex: 1 }}>
      <View>
        {ListHeaderComponent}
        <Graficas
          tipo="utilidad"
          ingresosPorSemana={ingresosPorSemana}
          egresosPorSemana={egresosPorSemana}
          utilidadPorSemana={utilidadPorSemana}
          ingresos={filteredIngresos}
          egresos={filteredEgresos}
          selectedMonth={selectedMonth}
          selectedYear={selectedYear}
        />
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  buttonRow: { flexDirection: 'row', justifyContent: 'space-around', marginBottom: 16 },
  mainButton: { flex: 1, marginHorizontal: 6, paddingVertical: 12, borderRadius: 10, alignItems: 'center' },
  buttonText: { color: '#fff', fontSize: 16, fontWeight: '600' },
  filterContainer: { marginHorizontal: 20, marginBottom: 12 },
  input: { backgroundColor: '#F7F8FA', borderRadius: 8, padding: 10, borderWidth: 1, borderColor: '#DDD' },
  usernameButton: { borderRadius: 15, paddingHorizontal: 12, paddingVertical: 6, marginRight: 8, borderWidth: 1, borderColor: '#CCC', marginBottom: 4 },
  selectorsRow: { flexDirection: 'row', justifyContent: 'center', marginBottom: 12 },
  picker: { height: 50, width: 150 },
  listItem: { marginHorizontal: 20, marginBottom: 8, backgroundColor: '#F9FAFB', borderRadius: 8, padding: 10, borderWidth: 1, borderColor: '#E0E0E0' },
  itemText: { fontSize: 15, color: '#333' },
  label: { color: '#1976D2', fontWeight: '600' },
  pagination: { flexDirection: 'row', justifyContent: 'center', alignItems: 'center', marginVertical: 10 },
  pageButton: { backgroundColor: '#1976D2', borderRadius: 8, padding: 8, marginHorizontal: 10 },
  pageButtonText: { color: '#fff', fontWeight: '600' },
  pageText: { fontSize: 16, color: '#333' },
  emptyText: { textAlign: 'center', color: '#999', marginTop: 10 },
  centered: { flex: 1, justifyContent: 'center', alignItems: 'center' },
});

export default ReporteScreen;
