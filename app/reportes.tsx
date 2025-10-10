
/* -------------------------------------------------- */
/* ReporteScreen.tsx (mejorado, compatible iOS/Android) */

import { collection, getDocs, getFirestore } from 'firebase/firestore';
import React, { useEffect, useState } from 'react';
import {
  Dimensions, FlatList, Modal, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View
} from 'react-native';
import Graficas from './graficas';

const screenWidth = Math.min(Dimensions.get('window').width - 32, 700);
const monthNames = ['Enero','Febrero','Marzo','Abril','Mayo','Junio','Julio','Agosto','Septiembre','Octubre','Noviembre','Diciembre'];

function getWeekOfMonth(date: Date) {
  const day = date.getDate();
  if (day <= 7) return 0; if (day <= 14) return 1; if (day <= 21) return 2; return 3;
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
  { key: 'ingreso', label: 'Ingresos', color: '#2e7d32' },
  { key: 'egreso', label: 'Egresos', color: '#c62828' },
  { key: 'utilidad', label: 'Utilidad', color: '#f59e0b' },
];

const ITEMS_PER_PAGE = 10;

const MonthYearPicker: React.FC<{
  month: number; year: number; years: number[]; onChange: (m: number, y: number) => void;
}> = ({ month, year, years, onChange }) => {
  const [open, setOpen] = useState(false);
  return (
    <>
      <TouchableOpacity style={styles.selectorButton} onPress={() => setOpen(true)} accessibilityRole="button">
        <Text style={styles.selectorText}>{monthNames[month]} {year} ⌄</Text>
      </TouchableOpacity>
      <Modal visible={open} animationType="slide" transparent>
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>Seleccionar Mes y Año</Text>
            <ScrollView horizontal contentContainerStyle={{ paddingHorizontal: 8, paddingVertical: 10 }}>
              {monthNames.map((m, i) => (
                <TouchableOpacity key={m} style={[styles.modalChip, month === i && styles.modalChipActive]} onPress={() => onChange(i, year)}>
                  <Text style={[styles.modalChipText, month === i && { color: '#fff' }]}>{m}</Text>
                </TouchableOpacity>
              ))}
            </ScrollView>
            <ScrollView style={{ maxHeight: 220 }}>
              {years.map(y => (
                <TouchableOpacity key={y} style={[styles.yearRow, y === year && styles.yearRowActive]} onPress={() => onChange(month, y)}>
                  <Text style={[styles.yearText, y === year && { color: '#fff' }]}>{y}</Text>
                </TouchableOpacity>
              ))}
            </ScrollView>
            <TouchableOpacity style={styles.modalClose} onPress={() => setOpen(false)}>
              <Text style={{ color: '#fff', fontWeight: '700' }}>Cerrar</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </>
  );
};

const ReporteScreen: React.FC = () => {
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
      const [ingSnap, egrSnap] = await Promise.all([getDocs(collection(db, 'ingresos')), getDocs(collection(db, 'egresos'))]);
      setIngresos(ingSnap.docs.map(d => d.data()));
      setEgresos(egrSnap.docs.map(d => d.data()));
      setLoading(false);
    };
    fetchData();
  }, []);

  const allUsernames = Array.from(new Set([...ingresos.map(i => i.username).filter(Boolean), ...egresos.map(e => e.username).filter(Boolean)]));
  const allCategorias = Array.from(new Set(egresos.map(e => (e.categoria || '').trim()).filter(c => c !== '')));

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

  const ingresosPorSemana = [0,0,0,0];
  filteredIngresos.forEach(item => { const fecha = new Date(item.fecha.seconds ? item.fecha.seconds * 1000 : item.fecha); ingresosPorSemana[getWeekOfMonth(fecha)] += item.monto_total || 0; });
  const egresosPorSemana = [0,0,0,0];
  filteredEgresos.forEach(item => { const fecha = new Date(item.fecha.seconds ? item.fecha.seconds * 1000 : item.fecha); egresosPorSemana[getWeekOfMonth(fecha)] += item.monto || 0; });
  const utilidadPorSemana = ingresosPorSemana.map((ing, i) => ing - egresosPorSemana[i]);

  if (loading) return (
    <View style={styles.centered}><Text>Cargando datos...</Text></View>
  );

  const renderIngresoItem = ({ item }: { item: any }) => {
    const fecha = new Date(item.fecha.seconds ? item.fecha.seconds * 1000 : item.fecha);
    return (
      <View style={styles.listItem}>
        <Text style={styles.itemTitle}>{item.username || 'Sin usuario'}</Text>
        <Text style={styles.itemText}>{fecha.toLocaleDateString()} • {item.tipo}</Text>
        <Text style={styles.itemAmount}>${item.monto_total}</Text>
      </View>
    );
  };

  const renderEgresoItem = ({ item }: { item: any }) => {
    const fecha = new Date(item.fecha.seconds ? item.fecha.seconds * 1000 : item.fecha);
    return (
      <View style={styles.listItem}>
        <Text style={styles.itemTitle}>{item.username || 'Sin usuario'}</Text>
        <Text style={styles.itemText}>{item.categoria} • {fecha.toLocaleDateString()}</Text>
        <Text style={styles.itemAmount}>${item.monto}</Text>
      </View>
    );
  };

  const ingresosPaged = filteredIngresos.slice((page-1)*ITEMS_PER_PAGE, page*ITEMS_PER_PAGE);
  const egresosPaged = filteredEgresos.slice((page-1)*ITEMS_PER_PAGE, page*ITEMS_PER_PAGE);
  const totalPages = activeTab === 'ingreso' ? Math.max(1, Math.ceil(filteredIngresos.length / ITEMS_PER_PAGE)) : Math.max(1, Math.ceil(filteredEgresos.length / ITEMS_PER_PAGE));

  const handleNextPage = () => setPage(p => Math.min(totalPages, p+1));
  const handlePrevPage = () => setPage(p => Math.max(1, p-1));

  const years = getDistinctYears(ingresos, egresos);

  const Header = (
    <View>
      <View style={styles.buttonRow}>
        {BUTTONS.map(b => (
          <TouchableOpacity key={b.key} style={[styles.mainButton, { backgroundColor: b.color, opacity: activeTab === b.key ? 1 : 0.75 }]} onPress={() => { setActiveTab(b.key); setPage(1); }}>
            <Text style={styles.buttonText}>{b.label}</Text>
          </TouchableOpacity>
        ))}
      </View>

      <View style={styles.searchRow}>
        <TextInput placeholder="Buscar usuario" value={usernameFilter} onChangeText={setUsernameFilter} style={styles.searchInput} />
        <TouchableOpacity onPress={() => { setUsernameFilter(''); setCategoriaFilter('todas'); }} style={styles.clearBtn}><Text style={styles.clearText}>Limpiar</Text></TouchableOpacity>
      </View>

      <View style={styles.pickersRow}>
        <MonthYearPicker month={selectedMonth} year={selectedYear} years={years.length ? years : [new Date().getFullYear()]} onChange={(m,y) => { setSelectedMonth(m); setSelectedYear(y); setPage(1); }} />

        {activeTab === 'egreso' && (
          <TouchableOpacity style={styles.selectorButton} onPress={() => { /* keep UI simple: could open modal to choose category */ }}>
            <Text style={styles.selectorText}>Cat: {categoriaFilter === 'todas' ? 'Todas' : categoriaFilter} ⌄</Text>
          </TouchableOpacity>
        )}
      </View>

      <View style={{ marginTop: 8 }} />

      {activeTab === 'ingreso' && <Graficas tipo="ingreso" datosPorSemana={ingresosPorSemana} selectedMonth={selectedMonth} selectedYear={selectedYear} />}
      {activeTab === 'egreso' && <Graficas tipo="egreso" datosPorSemana={egresosPorSemana} selectedMonth={selectedMonth} selectedYear={selectedYear} />}
      {activeTab === 'utilidad' && <Graficas tipo="utilidad" ingresosPorSemana={ingresosPorSemana} egresosPorSemana={egresosPorSemana} utilidadPorSemana={utilidadPorSemana} ingresos={filteredIngresos} egresos={filteredEgresos} selectedMonth={selectedMonth} selectedYear={selectedYear} />}

      <View style={{ height: 12 }} />
    </View>
  );

  if (activeTab === 'ingreso') {
    return (
      <FlatList data={ingresosPaged} renderItem={renderIngresoItem} keyExtractor={(_, i) => 'ing_'+i} ListHeaderComponent={Header} ListEmptyComponent={<Text style={styles.emptyText}>No hay ingresos.</Text>} contentContainerStyle={{ paddingBottom: 100 }} ListFooterComponent={() => (
        totalPages > 1 && (
          <View style={styles.pagination}>
            <TouchableOpacity onPress={handlePrevPage} disabled={page===1} style={[styles.pageButton, page===1 && { opacity: 0.4 }]}>
              <Text style={styles.pageButtonText}>← Anterior</Text>
            </TouchableOpacity>
            <Text style={styles.pageText}>{page} / {totalPages}</Text>
            <TouchableOpacity onPress={handleNextPage} disabled={page===totalPages} style={[styles.pageButton, page===totalPages && { opacity: 0.4 }]}>
              <Text style={styles.pageButtonText}>Siguiente →</Text>
            </TouchableOpacity>
          </View>
        )
      )} />
    );
  }

  if (activeTab === 'egreso') {
    return (
      <FlatList data={egresosPaged} renderItem={renderEgresoItem} keyExtractor={(_, i) => 'egr_'+i} ListHeaderComponent={Header} ListEmptyComponent={<Text style={styles.emptyText}>No hay egresos.</Text>} contentContainerStyle={{ paddingBottom: 100 }} ListFooterComponent={() => (
        totalPages > 1 && (
          <View style={styles.pagination}>
            <TouchableOpacity onPress={handlePrevPage} disabled={page===1} style={[styles.pageButton, page===1 && { opacity: 0.4 }]}>
              <Text style={styles.pageButtonText}>← Anterior</Text>
            </TouchableOpacity>
            <Text style={styles.pageText}>{page} / {totalPages}</Text>
            <TouchableOpacity onPress={handleNextPage} disabled={page===totalPages} style={[styles.pageButton, page===totalPages && { opacity: 0.4 }]}>
              <Text style={styles.pageButtonText}>Siguiente →</Text>
            </TouchableOpacity>
          </View>
        )
      )} />
    );
  }

  return (
    <ScrollView style={{ flex: 1 }}>
      {Header}
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  buttonRow: { flexDirection: 'row', justifyContent: 'space-between', marginHorizontal: 16, marginTop: 12 },
  mainButton: { flex: 1, marginHorizontal: 6, paddingVertical: 12, borderRadius: 12, alignItems: 'center' },
  buttonText: { color: '#fff', fontSize: 15, fontWeight: '700' },
  searchRow: { flexDirection: 'row', alignItems: 'center', marginHorizontal: 16, marginTop: 12 },
  searchInput: { flex: 1, backgroundColor: '#f1f5f9', borderRadius: 10, padding: 10, borderWidth: 1, borderColor: '#e2e8f0' },
  clearBtn: { marginLeft: 8, paddingHorizontal: 12, paddingVertical: 8, backgroundColor: '#ef4444', borderRadius: 8 },
  clearText: { color: '#fff', fontWeight: '700' },
  pickersRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginHorizontal: 16, marginTop: 12 },
  selectorButton: { flex: 1, backgroundColor: '#eef2ff', padding: 12, borderRadius: 10, marginRight: 8, alignItems: 'center' },
  selectorText: { color: '#1e293b', fontWeight: '700' },
  listItem: { marginHorizontal: 16, marginVertical: 8, backgroundColor: '#fff', borderRadius: 12, padding: 12, borderWidth: 1, borderColor: '#e6eef8', elevation: 1 },
  itemTitle: { fontSize: 16, fontWeight: '700', color: '#0f172a' },
  itemText: { color: '#475569', marginTop: 4 },
  itemAmount: { marginTop: 8, fontWeight: '800', fontSize: 16, color: '#0f172a' },
  pagination: { flexDirection: 'row', justifyContent: 'center', alignItems: 'center', marginVertical: 16 },
  pageButton: { backgroundColor: '#0ea5a0', borderRadius: 8, padding: 8, marginHorizontal: 12 },
  pageButtonText: { color: '#fff', fontWeight: '700' },
  pageText: { fontSize: 15, color: '#0f172a' },
  emptyText: { textAlign: 'center', color: '#94a3b8', marginTop: 16 },
  centered: { flex: 1, justifyContent: 'center', alignItems: 'center' },

  // Modal styles
  modalOverlay: { flex: 1, backgroundColor: 'rgba(2,6,23,0.6)', justifyContent: 'center', alignItems: 'center' },
  modalContent: { width: '92%', maxHeight: '80%', backgroundColor: '#fff', borderRadius: 12, padding: 12 },
  modalTitle: { fontSize: 16, fontWeight: '800', marginBottom: 8, color: '#0f172a' },
  modalChip: { paddingHorizontal: 12, paddingVertical: 8, borderRadius: 20, backgroundColor: '#f1f5f9', marginRight: 8 },
  modalChipActive: { backgroundColor: '#0ea5a0' },
  modalChipText: { fontWeight: '700', color: '#0f172a' },
  yearRow: { paddingVertical: 12, paddingHorizontal: 8, borderBottomWidth: 1, borderColor: '#eef2f7' },
  yearRowActive: { backgroundColor: '#0ea5a0' },
  yearText: { fontWeight: '700', color: '#0f172a' },
  modalClose: { marginTop: 12, backgroundColor: '#0f172a', padding: 12, borderRadius: 10, alignItems: 'center' },
});

export default ReporteScreen;
