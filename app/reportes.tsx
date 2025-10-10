import { ThemedText } from '@/components/themed-text';
import { ThemedTextInput } from '@/components/ui/themed-text-input';
import { collection, getDocs, getFirestore } from 'firebase/firestore';
import React, { useEffect, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  StyleSheet,
  TouchableOpacity,
  View,
  ScrollView
} from 'react-native';
import Graficas from './graficas';
import { Ionicons } from '@expo/vector-icons';

const monthNames = ['Enero','Febrero','Marzo','Abril','Mayo','Junio','Julio','Agosto','Septiembre','Octubre','Noviembre','Diciembre'];

const ITEMS_PER_PAGE = 5;

// Helper function to format currency
const formatCurrency = (amount: number) => {
  return `$${amount.toFixed(2).replace(/\d(?=(\d{3})+\.)/g, '$&,')}`;
};

const ReporteScreen: React.FC = () => {
  const [ingresos, setIngresos] = useState<any[]>([]);
  const [egresos, setEgresos] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'ingreso' | 'egreso' | 'utilidad'>('ingreso');
  const [usernameFilter, setUsernameFilter] = useState<string>('');
  const [page, setPage] = useState<number>(1);

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      const db = getFirestore();
      try {
        const [ingSnap, egrSnap] = await Promise.all([
          getDocs(collection(db, 'ingresos')),
          getDocs(collection(db, 'egresos')),
        ]);
        setIngresos(ingSnap.docs.map(d => ({ id: d.id, ...d.data() })));
        setEgresos(egrSnap.docs.map(d => ({ id: d.id, ...d.data() })));
      } catch (error) {
        console.error("Error fetching data: ", error);
      }
      setLoading(false);
    };
    fetchData();
  }, []);

  const { filteredIngresos, filteredEgresos, totalIngresos, totalEgresos, utilidad } = useMemo(() => {
    const filteredIng = ingresos.filter(i => !usernameFilter || i.username?.toLowerCase().includes(usernameFilter.toLowerCase()));
    const filteredEgr = egresos.filter(e => !usernameFilter || e.username?.toLowerCase().includes(usernameFilter.toLowerCase()));

    const totalIng = filteredIng.reduce((acc, item) => acc + (item.monto_total || 0), 0);
    const totalEgr = filteredEgr.reduce((acc, item) => acc + (item.monto || 0), 0);

    return {
      filteredIngresos: filteredIng,
      filteredEgresos: filteredEgr,
      totalIngresos: totalIng,
      totalEgresos: totalEgr,
      utilidad: totalIng - totalEgr,
    };
  }, [ingresos, egresos, usernameFilter]);

  const dataForList = activeTab === 'ingreso' ? filteredIngresos : filteredEgresos;
  const paginatedData = dataForList.slice((page - 1) * ITEMS_PER_PAGE, page * ITEMS_PER_PAGE);
  const totalPages = Math.ceil(dataForList.length / ITEMS_PER_PAGE);

  const renderSummary = () => (
    <View style={styles.summaryContainer}>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.summaryScroll}>
            <SummaryCard title="Total Ingresos" value={formatCurrency(totalIngresos)} icon="arrow-up-circle" color="#7ed957" />
            <SummaryCard title="Total Egresos" value={formatCurrency(totalEgresos)} icon="arrow-down-circle" color="#D32F2F" />
            <SummaryCard title="Utilidad" value={formatCurrency(utilidad)} icon="wallet" color="#f59e0b" />
        </ScrollView>
    </View>
  );

  const renderFilters = () => (
    <View style={[styles.card, styles.filtersContainer]}>
        <ThemedTextInput
            placeholder="Buscar por nombre de usuario..."
            value={usernameFilter}
            onChangeText={setUsernameFilter}
            style={styles.searchInput}
        />
    </View>
  );

  const renderChart = () => {
    const ingresosPorSemana = [0,0,0,0];
    filteredIngresos.forEach(item => { const fecha = new Date(item.fecha.seconds * 1000); ingresosPorSemana[Math.floor(fecha.getDate() / 7)] += item.monto_total || 0; });
    const egresosPorSemana = [0,0,0,0];
    filteredEgresos.forEach(item => { const fecha = new Date(item.fecha.seconds * 1000); egresosPorSemana[Math.floor(fecha.getDate() / 7)] += item.monto || 0; });
    const utilidadPorSemana = ingresosPorSemana.map((ing, i) => ing - egresosPorSemana[i]);

    return (
        <View style={styles.card}>
            <Graficas
                tipo={activeTab}
                datosPorSemana={activeTab === 'ingreso' ? ingresosPorSemana : egresosPorSemana}
                ingresosPorSemana={ingresosPorSemana}
                egresosPorSemana={egresosPorSemana}
                utilidadPorSemana={utilidadPorSemana}
                ingresos={filteredIngresos}
                egresos={filteredEgresos}
                selectedMonth={new Date().getMonth()}
                selectedYear={new Date().getFullYear()}
            />
        </View>
    );
  };

  const renderListItem = ({ item }: { item: any }) => {
    const isIngreso = activeTab === 'ingreso';
    const fecha = item.fecha ? new Date(item.fecha.seconds * 1000).toLocaleDateString() : 'N/A';
    const amount = isIngreso ? item.monto_total : item.monto;

    return (
        <View style={styles.listItemContainer}>
            <View style={[styles.listItemIcon, { backgroundColor: isIngreso ? '#7ed957' : '#D32F2F' }]}>
                <Ionicons name={isIngreso ? 'arrow-up' : 'arrow-down'} size={24} color="#fff" />
            </View>
            <View style={styles.listItemTextContainer}>
                <ThemedText style={styles.listItemTitle}>{item.username || 'N/A'}</ThemedText>
                <ThemedText style={styles.listItemSubtitle}>{isIngreso ? item.tipo : item.categoria} - {fecha}</ThemedText>
            </View>
            <ThemedText style={[styles.listItemAmount, { color: isIngreso ? '#7ed957' : '#D32F2F' }]}>{formatCurrency(amount)}</ThemedText>
        </View>
    );
  };

  const renderListHeader = () => (
    <>
        <ThemedText style={styles.headerTitle}>Reportes</ThemedText>
        {renderSummary()}
        <SegmentedControl activeTab={activeTab} onTabPress={(tab) => { setActiveTab(tab); setPage(1); }} />
        {renderFilters()}
        {renderChart()}
        <ThemedText style={styles.listHeaderTitle}>Transacciones Recientes</ThemedText>
    </>
  );

  if (loading) {
    return <View style={styles.centered}><ActivityIndicator size="large" color="#7ed957" /></View>;
  }

  return (
    <FlatList
        style={styles.container}
        data={paginatedData}
        keyExtractor={(item) => item.id}
        renderItem={renderListItem}
        ListHeaderComponent={renderListHeader}
        ListEmptyComponent={<View style={styles.centered}><ThemedText>No hay transacciones.</ThemedText></View>}
        ListFooterComponent={() => (
            totalPages > 1 && (
                <View style={styles.paginationContainer}>
                    <TouchableOpacity onPress={() => setPage(p => Math.max(1, p - 1))} disabled={page === 1} style={[styles.paginationButton, page === 1 && styles.disabledButton]}>
                        <Ionicons name="chevron-back" size={24} color="#fff" />
                    </TouchableOpacity>
                    <ThemedText style={styles.paginationText}>{page} / {totalPages}</ThemedText>
                    <TouchableOpacity onPress={() => setPage(p => Math.min(totalPages, p + 1))} disabled={page === totalPages} style={[styles.paginationButton, page === totalPages && styles.disabledButton]}>
                        <Ionicons name="chevron-forward" size={24} color="#fff" />
                    </TouchableOpacity>
                </View>
            )
        )}
        contentContainerStyle={styles.contentContainer}
    />
  );
};

const SummaryCard = ({ title, value, icon, color }: { title: string, value: string, icon: any, color: string }) => (
    <View style={[styles.summaryCard, { borderLeftColor: color }]}>
        <Ionicons name={icon} size={32} color={color} style={styles.summaryIcon} />
        <View>
            <ThemedText style={styles.summaryTitle}>{title}</ThemedText>
            <ThemedText style={styles.summaryValue}>{value}</ThemedText>
        </View>
    </View>
);

const SegmentedControl = ({ activeTab, onTabPress }: { activeTab: string, onTabPress: (tab: any) => void }) => (
    <View style={styles.segmentedControlContainer}>
        {['ingreso', 'egreso', 'utilidad'].map((tab) => (
            <TouchableOpacity
                key={tab}
                style={[styles.segmentedButton, activeTab === tab && styles.segmentedButtonActive]}
                onPress={() => onTabPress(tab as any)}>
                <ThemedText style={[styles.segmentedButtonText, activeTab === tab && styles.segmentedButtonTextActive]}>
                    {tab.charAt(0).toUpperCase() + tab.slice(1)}
                </ThemedText>
            </TouchableOpacity>
        ))}
    </View>
);

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#F5F5F5',
    },
    contentContainer: {
        paddingHorizontal: 16,
        paddingBottom: 32,
    },
    centered: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: '#F5F5F5',
    },
    headerTitle: {
        fontSize: 32,
        fontWeight: 'bold',
        marginVertical: 16,
        color: '#333',
    },
    summaryContainer: {
        marginBottom: 16,
    },
    summaryScroll: {
        paddingRight: 16,
    },
    summaryCard: {
        backgroundColor: '#fff',
        borderRadius: 8,
        padding: 16,
        marginRight: 12,
        flexDirection: 'row',
        alignItems: 'center',
        borderLeftWidth: 5,
        width: 220,
    },
    summaryIcon: {
        marginRight: 12,
    },
    summaryTitle: {
        fontSize: 14,
        color: '#666',
    },
    summaryValue: {
        fontSize: 20,
        fontWeight: 'bold',
        color: '#333',
    },
    segmentedControlContainer: {
        flexDirection: 'row',
        backgroundColor: '#E0E0E0',
        borderRadius: 8,
        marginBottom: 16,
        padding: 4,
    },
    segmentedButton: {
        flex: 1,
        paddingVertical: 10,
        borderRadius: 6,
        alignItems: 'center',
    },
    segmentedButtonActive: {
        backgroundColor: '#fff',
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.22,
        shadowRadius: 2.22,
        elevation: 3,
    },
    segmentedButtonText: {
        fontWeight: '600',
        color: '#666',
    },
    segmentedButtonTextActive: {
        color: '#333',
    },
    card: {
        backgroundColor: '#fff',
        borderRadius: 8,
        padding: 16,
        marginBottom: 16,
    },
    filtersContainer: {
        // No extra styles needed for now
    },
    searchInput: {
        backgroundColor: '#F5F5F5',
        borderRadius: 8,
        padding: 12,
        borderWidth: 0, // Remove border
    },
    listHeaderTitle: {
        fontSize: 20,
        fontWeight: 'bold',
        color: '#333',
        marginBottom: 12,
    },
    listItemContainer: {
        backgroundColor: '#fff',
        borderRadius: 8,
        padding: 16,
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 12,
    },
    listItemIcon: {
        padding: 10,
        borderRadius: 25, // Make it a circle
        marginRight: 16,
    },
    listItemTextContainer: {
        flex: 1,
    },
    listItemTitle: {
        fontSize: 16,
        fontWeight: 'bold',
    },
    listItemSubtitle: {
        fontSize: 14,
        color: '#666',
    },
    listItemAmount: {
        fontSize: 16,
        fontWeight: 'bold',
    },
    paginationContainer: {
        flexDirection: 'row',
        justifyContent: 'center',
        alignItems: 'center',
        marginTop: 16,
    },
    paginationButton: {
        backgroundColor: '#7ed957',
        borderRadius: 20, // Circle button
        padding: 8,
        marginHorizontal: 16,
    },
    disabledButton: {
        backgroundColor: '#ccc',
    },
    paginationText: {
        fontSize: 16,
        fontWeight: 'bold',
    },
});

export default ReporteScreen;