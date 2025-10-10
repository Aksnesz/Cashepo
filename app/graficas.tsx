// Graficas.tsx
import React from 'react';
import { Dimensions, StyleSheet, Text, View } from 'react-native';
import { BarChart, PieChart } from 'react-native-chart-kit';

const screenWidth = Math.min(Dimensions.get('window').width - 32, 700);
const monthNames = [
  'Enero','Febrero','Marzo','Abril','Mayo','Junio','Julio','Agosto','Septiembre','Octubre','Noviembre','Diciembre'
];

interface GraficasProps {
  tipo: 'ingreso' | 'egreso' | 'utilidad';
  datosPorSemana?: number[];
  ingresosPorSemana?: number[];
  egresosPorSemana?: number[];
  utilidadPorSemana?: number[];
  ingresos?: any[];
  egresos?: any[];
  selectedMonth: number;
  selectedYear: number;
}

const Graficas: React.FC<GraficasProps> = ({
  tipo,
  datosPorSemana,
  ingresosPorSemana = [],
  egresosPorSemana = [],
  utilidadPorSemana = [],
  ingresos = [],
  egresos = [],
  selectedMonth,
  selectedYear,
}) => {
  const labels = ['Sem 1', 'Sem 2', 'Sem 3', 'Sem 4'];

  if (tipo === 'ingreso' || tipo === 'egreso') {
    const color = tipo === 'ingreso' ? '#2e7d32' : '#c62828';
    return (
      <View style={styles.container}>
        <Text style={styles.title}>{tipo === 'ingreso' ? 'Ingresos' : 'Egresos'} — {monthNames[selectedMonth]} {selectedYear}</Text>
        <BarChart
          data={{ labels, datasets: [{ data: datosPorSemana || [0,0,0,0] }] }}
          width={screenWidth}
          height={200}
          fromZero
          showBarTops={false}
          chartConfig={{
            backgroundGradientFrom: '#FFFFFF',
            backgroundGradientTo: '#FFFFFF',
            decimalPlaces: 0,
            color: () => color,
            labelColor: () => '#374151',
            propsForBackgroundLines: { stroke: '#F1F5F9' },
            barPercentage: 0.6,
          }}
          style={styles.chart}
          yAxisLabel=""      // 👈 agregado
  yAxisSuffix=""  
        />
      </View>
    );
  }

  // utilidad
  const totalIngresos = ingresos.reduce((acc, item) => acc + (item.monto_total || 0), 0);
  const totalEgresos = egresos.reduce((acc, item) => acc + (item.monto || 0), 0);
  const utilidad = totalIngresos - totalEgresos;
  const totalTransacciones = ingresos.length + egresos.length;
  const porcentajeIngresos = totalTransacciones ? (ingresos.length / totalTransacciones) * 100 : 0;
  const porcentajeEgresos = totalTransacciones ? (egresos.length / totalTransacciones) * 100 : 0;

  const totalUtilidadEgresos = utilidad > 0 ? utilidad + totalEgresos : totalEgresos;
  const porcentajeUtilidad = utilidad > 0 ? (utilidad / totalUtilidadEgresos) * 100 : 0;
  const porcentajeTotalEgresos = utilidad > 0 ? (totalEgresos / totalUtilidadEgresos) * 100 : 100;

  const dataPieUtilidad = [
    { name: 'Utilidad', population: utilidad > 0 ? utilidad : 0, color: '#2e7d32', legendFontColor: '#374151', legendFontSize: 14 },
    { name: 'Egresos', population: totalEgresos, color: '#c62828', legendFontColor: '#374151', legendFontSize: 14 }
  ];

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Utilidad — {monthNames[selectedMonth]} {selectedYear}</Text>

      <BarChart
        data={{ labels, datasets: [{ data: utilidadPorSemana || [0,0,0,0] }] }}
        width={screenWidth}
        height={200}
        fromZero
        chartConfig={{
          backgroundGradientFrom: '#FFFFFF',
          backgroundGradientTo: '#FFFFFF',
          decimalPlaces: 0,
          color: () => '#1565c0',
          labelColor: () => '#374151',
          propsForBackgroundLines: { stroke: '#F1F5F9' },
          barPercentage: 0.6,
        }}
        style={styles.chart}
        yAxisLabel=""      // 👈 agregado
  yAxisSuffix=""  
      />

      <View style={styles.tableContainer}>
        <View style={styles.tableHeader}>
          <Text style={[styles.tableCell, styles.tableHeaderCell]}>Semana</Text>
          <Text style={[styles.tableCell, styles.green]}>Ingreso</Text>
          <Text style={[styles.tableCell, styles.red]}>Egreso</Text>
          <Text style={[styles.tableCell, styles.blue]}>Utilidad</Text>
        </View>
        {[0,1,2,3].map(i => (
          <View key={i} style={styles.tableRow}>
            <Text style={styles.tableCell}>S{i+1}</Text>
            <Text style={[styles.tableCell, styles.green]}>{ingresosPorSemana[i] ?? 0}</Text>
            <Text style={[styles.tableCell, styles.red]}>{egresosPorSemana[i] ?? 0}</Text>
            <Text style={[styles.tableCell, styles.blue]}>{(utilidadPorSemana[i] ?? 0)}</Text>
          </View>
        ))}
      </View>

      <Text style={styles.subtitle}>Utilidad vs Egresos (Totales)</Text>
      <PieChart
        data={dataPieUtilidad}
        width={screenWidth}
        height={150}
        chartConfig={{
          backgroundGradientFrom: '#fff',
          backgroundGradientTo: '#fff',
          color: () => '#1976d2',
          labelColor: () => '#374151'
        }}
        accessor="population"
        backgroundColor="transparent"
        paddingLeft="10"
        absolute
      />

      <Text style={styles.pieCaption}>Utilidad: {utilidad} ({porcentajeUtilidad.toFixed(1)}%) • Egresos: {totalEgresos} ({porcentajeTotalEgresos.toFixed(1)}%)</Text>

      <Text style={styles.subtitle}>Transacciones</Text>
      <PieChart
        data={[
          { name: 'Egresos', population: egresos.length, color: '#c62828', legendFontColor: '#374151', legendFontSize: 14 },
          { name: 'Ingresos', population: ingresos.length, color: '#2e7d32', legendFontColor: '#374151', legendFontSize: 14 }
        ]}
        width={screenWidth}
        height={150}
        chartConfig={{ backgroundGradientFrom: '#fff', backgroundGradientTo: '#fff', color: () => '#1976d2', labelColor: () => '#374151' }}
        accessor="population"
        backgroundColor="transparent"
        paddingLeft="10"
        absolute
      />

      <Text style={styles.pieCaption}>Egresos: {egresos.length} ({porcentajeEgresos.toFixed(1)}%) • Ingresos: {ingresos.length} ({porcentajeIngresos.toFixed(1)}%)</Text>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { paddingHorizontal: 16, paddingVertical: 8 },
  title: { fontSize: 18, fontWeight: '700', color: '#0f172a', marginBottom: 8 },
  subtitle: { fontSize: 15, fontWeight: '600', color: '#374151', marginTop: 12, marginBottom: 6 },
  chart: { borderRadius: 12, elevation: 1, backgroundColor: '#fff' },
  tableContainer: { borderRadius: 10, overflow: 'hidden', borderWidth: 1, borderColor: '#e6eef8', backgroundColor: '#fff', marginTop: 10 },
  tableHeader: { flexDirection: 'row', backgroundColor: '#f1f5f9', paddingVertical: 8 },
  tableRow: { flexDirection: 'row', paddingVertical: 10, borderTopWidth: 1, borderColor: '#f1f5f9' },
  tableCell: { flex: 1, textAlign: 'center', fontSize: 14, color: '#0f172a' },
  tableHeaderCell: { fontWeight: '700' },
  green: { color: '#2e7d32', fontWeight: '600' },
  red: { color: '#c62828', fontWeight: '600' },
  blue: { color: '#1565c0', fontWeight: '600' },
  pieCaption: { textAlign: 'center', color: '#475569', marginVertical: 6 },
});

export default Graficas;

