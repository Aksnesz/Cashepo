import { Picker } from '@react-native-picker/picker';
import { collection, getDocs, getFirestore } from 'firebase/firestore';
import React, { useEffect, useState } from 'react';
import { Dimensions, ScrollView, StyleSheet, Text, View } from 'react-native';
import { BarChart, PieChart } from 'react-native-chart-kit';

const screenWidth = Math.min(Dimensions.get('window').width - 40, 500);

function getWeekOfMonth(date: Date) {
  const day = date.getDate();
  if (day <= 7) return 0;
  if (day <= 14) return 1;
  if (day <= 21) return 2;
  return 3;
}

function getDistinctYears(ingresos: any[], egresos: any[]) {
  const years = new Set<number>();
  ingresos.forEach(i => {
    if (i.fecha) {
      const d = new Date(i.fecha.seconds ? i.fecha.seconds * 1000 : i.fecha);
      years.add(d.getFullYear());
    }
  });
  egresos.forEach(e => {
    if (e.fecha) {
      const d = new Date(e.fecha.seconds ? e.fecha.seconds * 1000 : e.fecha);
      years.add(d.getFullYear());
    }
  });
  return Array.from(years).sort((a, b) => a - b);
}

const monthNames = [
  'Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio',
  'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre'
];

const ReporteScreen = () => {
  const [ingresos, setIngresos] = useState<any[]>([]);
  const [egresos, setEgresos] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedMonth, setSelectedMonth] = useState<number>(new Date().getMonth());
  const [selectedYear, setSelectedYear] = useState<number>(new Date().getFullYear());

  useEffect(() => {
    const fetchData = async () => {
      const db = getFirestore();
      const ingresosSnap = await getDocs(collection(db, 'ingresos'));
      const egresosSnap = await getDocs(collection(db, 'egresos'));
      setIngresos(ingresosSnap.docs.map(doc => doc.data()));
      setEgresos(egresosSnap.docs.map(doc => doc.data()));
      setLoading(false);
    };
    fetchData();
  }, []);

  // Para pickers de año
  const availableYears = getDistinctYears(ingresos, egresos);
  // ----------------- Transacciones Totales -----------------
  const totalIngresos = ingresos.length;
  const totalEgresos = egresos.length;
  const totalTransacciones = totalIngresos + totalEgresos;
  const porcentajeIngresos = totalTransacciones ? (totalIngresos / totalTransacciones) * 100 : 0;
  const porcentajeEgresos = totalTransacciones ? (totalEgresos / totalTransacciones) * 100 : 0;
  // --------------------------------------------------------

  // --------- Datos agrupados por 4 semanas del mes --------
  const ingresosPorSemana = [0, 0, 0, 0];
  const egresosPorSemana = [0, 0, 0, 0];

  ingresos.forEach(item => {
    if (!item.fecha) return;
    const fecha = new Date(item.fecha.seconds ? item.fecha.seconds * 1000 : item.fecha);
    if (fecha.getFullYear() === selectedYear && fecha.getMonth() === selectedMonth) {
      const semana = getWeekOfMonth(fecha);
      ingresosPorSemana[semana] += item.monto_total || 0;
    }
  });

  egresos.forEach(item => {
    if (!item.fecha) return;
    const fecha = new Date(item.fecha.seconds ? item.fecha.seconds * 1000 : item.fecha);
    if (fecha.getFullYear() === selectedYear && fecha.getMonth() === selectedMonth) {
      const semana = getWeekOfMonth(fecha);
      egresosPorSemana[semana] += item.monto || 0;
    }
  });

  const utilidadPorSemana = ingresosPorSemana.map(
    (ing, idx) => ing - egresosPorSemana[idx]
  );

  if (loading) {
    return (
      <View style={styles.centered}>
        <Text>Cargando datos...</Text>
      </View>
    );
  }

  return (
    <ScrollView contentContainerStyle={styles.scrollContainer}>
      <View style={styles.chartContainer}>
  <Text style={styles.title}>Transacciones Totales</Text>
  <PieChart
    data={[
      {
        name: 'Egresos',
        population: totalEgresos,
        color: '#d32f2f',
        legendFontColor: '#d32f2f',
        legendFontSize: 15,
      },
      {
        name: 'Ingresos',
        population: totalIngresos,
        color: '#388e3c',
        legendFontColor: '#388e3c',
        legendFontSize: 15,
      },
    ]}
    width={screenWidth}
    height={190}
    chartConfig={{
  backgroundColor: '#FFF',
  backgroundGradientFrom: '#FFF',
  backgroundGradientTo: '#FFF',
  decimalPlaces: 0,
  color: (opacity = 1) => `rgba(25, 118, 210, ${opacity})`, // azul
  labelColor: () => '#1976D2',
  propsForBackgroundLines: { strokeDasharray: '', stroke: '#EEEEEE' },
  fillShadowGradient: '#1976D2',
  fillShadowGradientOpacity: 1,
  barPercentage: 0.6 // Opcional: ancho de barra
}}

    accessor="population"
    backgroundColor="#fff"
    paddingLeft="16"
    absolute
  />
  <Text style={styles.centerText}>
    Egresos: {totalEgresos} ({porcentajeEgresos.toFixed(1)}%) | Ingresos: {totalIngresos} ({porcentajeIngresos.toFixed(1)}%)
  </Text>
</View>
      {/* --- SELECTORES DE MES Y AÑO --- */}
      <View style={styles.selectorsRow}>
        <Picker
          selectedValue={selectedMonth}
          style={{ height: 50, width: 160 }}
          onValueChange={(itemValue) => setSelectedMonth(Number(itemValue))}
        >
          {monthNames.map((name, idx) => (
            <Picker.Item label={name} value={idx} key={idx} />
          ))}
        </Picker>
        <Picker
          selectedValue={selectedYear}
          style={{ height: 50, width: 120, marginLeft: 16, marginRight: 16 }}
          onValueChange={(itemValue) => setSelectedYear(Number(itemValue))}
        >
          {availableYears.map((year, idx) => (
            <Picker.Item label={year.toString()} value={year} key={idx} />
          ))}
        </Picker>
      </View>
      {/* --- GRAFICA DE BARRAS POR SEMANA --- */}
      <View style={styles.chartContainer}>
        <Text style={styles.title}>
          Utilidad ({monthNames[selectedMonth]} {selectedYear} por semana)
        </Text>
   <BarChart
  data={{
    labels: ['Semana 1', 'Semana 2', 'Semana 3', 'Semana 4'],
    datasets: [
      {
        data: utilidadPorSemana
      }
    ]
  }}
  width={screenWidth} // from react-native
  height={260}
  yAxisLabel=""
  yAxisSuffix=""
  
  chartConfig={{
    backgroundColor: "#FFF",
    backgroundGradientFrom: "#FFF",
    backgroundGradientTo: "#FFF",
    decimalPlaces: 0,
    color: (opacity = 1) => `rgba(25, 118, 210, ${opacity})`,
    labelColor: () => "#1976D2",
    fillShadowGradient: '#1976D2',
    fillShadowGradientOpacity: 1,
    propsForBackgroundLines: { strokeDasharray: '', stroke: '#EEE' },
    barPercentage: 0.6
  }}
  style={{ borderRadius: 10, marginVertical: 8, backgroundColor: '#FFF' }}
  fromZero
  showBarTops={false}
/>

<View style={{
  marginVertical: 16,
  borderRadius: 8,
  overflow: 'hidden',
  borderWidth: 1,
  borderColor: '#e0e0e0',
  maxWidth: 520,
  alignSelf: 'center',
  backgroundColor: '#f8f8f8',
  width: '80%',
}}>
  {/* Encabezado */}
  <View style={{ flexDirection: 'row', backgroundColor: '#eeeeee' }}>
    <Text style={{ flex: 1, fontWeight: 'bold', padding: 8, color: '#1976D2', textAlign: 'center' }}>Semana</Text>
    <Text style={{ flex: 1, fontWeight: 'bold', padding: 8, color: '#388e3c', textAlign: 'center' }}>Ingreso</Text>
    <Text style={{ flex: 1, fontWeight: 'bold', padding: 8, color: '#d32f2f', textAlign: 'center' }}>Egreso</Text>
    <Text style={{ flex: 1, fontWeight: 'bold', padding: 8, color: '#1565c0', textAlign: 'center' }}>Utilidad</Text>
  </View>
  {/* Filas */}
  {[0, 1, 2, 3].map(idx => (
    <View key={idx} style={{ flexDirection: 'row', borderTopWidth: idx ? 1 : 0, borderColor: '#e0e0e0' }}>
      <Text style={{ flex: 1, padding: 8, textAlign: 'center' }}>Semana {idx + 1}</Text>
      <Text style={{ flex: 1, padding: 8, textAlign: 'center', color: '#388e3c' }}>{ingresosPorSemana[idx]}</Text>
      <Text style={{ flex: 1, padding: 8, textAlign: 'center', color: '#d32f2f' }}>{egresosPorSemana[idx]}</Text>
      <Text style={{ flex: 1, padding: 8, textAlign: 'center', color: '#1565c0' }}>{utilidadPorSemana[idx]}</Text>
    </View>
  ))}
</View>



      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  scrollContainer: {
    alignItems: 'center',
    paddingVertical: 30,
    backgroundColor: '#fff',
  },
  chartContainer: {
    width: '100%',
    maxWidth: 520,
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    marginBottom: 30,
    shadowColor: '#000',
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  selectorsRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 10,
    marginTop: -10,
  },
  chart: {
    borderRadius: 10,
    marginVertical: 8,
  },
  title: {
    fontSize: 20,
    fontWeight: 'bold',
    marginBottom: 8,
    color: '#1976D2',
    textAlign: 'left',
  },
  centerText: {
    textAlign: 'center',
    fontSize: 16,
    color: '#333',
    marginTop: 4,
  },
  centered: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#fff',
  },
});

export default ReporteScreen;
