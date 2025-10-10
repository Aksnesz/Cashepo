import React from 'react';
import { Dimensions, StyleSheet, Text, View } from 'react-native';
import { BarChart, PieChart } from 'react-native-chart-kit';

const screenWidth = Math.min(Dimensions.get('window').width - 40, 500);
const monthNames = [
  'Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio',
  'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre'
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
  if (tipo === 'ingreso' || tipo === 'egreso') {
    const color = tipo === 'ingreso' ? '#388e3c' : '#d32f2f';
    const labels = ['Semana 1', 'Semana 2', 'Semana 3', 'Semana 4'];
    return (
      <View>
        <Text style={styles.chartTitle}>
          {tipo === 'ingreso' ? 'Ingresos' : 'Egresos'} por semana ({monthNames[selectedMonth]} {selectedYear})
        </Text>
        <BarChart
          data={{
            labels,
            datasets: [{ data: datosPorSemana || [] }]
          }}
          width={screenWidth}
          height={240}
          yAxisLabel=""
          yAxisSuffix=""
          chartConfig={{
            backgroundColor: '#FFF',
            backgroundGradientFrom: '#FFF',
            backgroundGradientTo: '#FFF',
            decimalPlaces: 0,
            color: (opacity = 1) => color,
            labelColor: () => '#1976D2',
            fillShadowGradient: color,
            fillShadowGradientOpacity: 1,
            propsForBackgroundLines: { strokeDasharray: '', stroke: '#EEE' },
            barPercentage: 0.7,
          }}
          style={{ borderRadius: 10, marginVertical: 8, backgroundColor: '#FFF' }}
          fromZero
          showBarTops={false}
        />
      </View>
    );
  }

  if (tipo === 'utilidad') {
    const totalIngresos = ingresos.reduce((acc, item) => acc + (item.monto_total || 0), 0);
    const totalEgresos = egresos.reduce((acc, item) => acc + (item.monto || 0), 0);
    const utilidad = totalIngresos - totalEgresos;
    const totalTransacciones = ingresos.length + egresos.length;
    const porcentajeIngresos = totalTransacciones ? (ingresos.length / totalTransacciones) * 100 : 0;
    const porcentajeEgresos = totalTransacciones ? (egresos.length / totalTransacciones) * 100 : 0;

    // Calcular porcentajes para utilidad y egresos en pastel
    const totalUtilidadEgresos = utilidad > 0 ? utilidad + totalEgresos : totalEgresos;
    const porcentajeUtilidad = utilidad > 0 ? (utilidad / totalUtilidadEgresos) * 100 : 0;
    const porcentajeTotalEgresos = utilidad > 0 ? (totalEgresos / totalUtilidadEgresos) * 100 : 100;

    const dataPieUtilidad = [
      {
        name: 'Utilidad',
        population: utilidad > 0 ? utilidad : 0,
        color: '#388e3c',
        legendFontColor: '#388e3c',
        legendFontSize: 15,
      },
      {
        name: 'Egresos',
        population: totalEgresos,
        color: '#d32f2f',
        legendFontColor: '#d32f2f',
        legendFontSize: 15,
      }
    ];

    const labels = ['Semana 1', 'Semana 2', 'Semana 3', 'Semana 4'];
    return (
      <View>
        <Text style={styles.chartTitle}>
          Utilidad por semana ({monthNames[selectedMonth]} {selectedYear})
        </Text>
        <BarChart
          data={{
            labels,
            datasets: [{ data: utilidadPorSemana }]
          }}
          width={screenWidth}
          height={240}
          yAxisLabel=""
          yAxisSuffix=""
          chartConfig={{
            backgroundColor: '#FFF',
            backgroundGradientFrom: '#FFF',
            backgroundGradientTo: '#FFF',
            decimalPlaces: 0,
            color: (opacity = 1) => '#1565c0',
            labelColor: () => "#1976D2",
            fillShadowGradient: '#1976D2',
            fillShadowGradientOpacity: 1,
            propsForBackgroundLines: { strokeDasharray: '', stroke: '#EEE' },
            barPercentage: 0.7,
          }}
          style={{ borderRadius: 10, marginVertical: 8, backgroundColor: '#FFF' }}
          fromZero
          showBarTops={false}
        />

        {/* Tabla semanal */}
        <View style={styles.tableContainer}>
          <View style={styles.tableRowHeader}>
            <Text style={styles.tableHeaderCol}>Semana</Text>
            <Text style={[styles.tableHeaderCol, { color:'#388e3c'}]}>Ingreso</Text>
            <Text style={[styles.tableHeaderCol, { color:'#d32f2f'}]}>Egreso</Text>
            <Text style={[styles.tableHeaderCol, { color:'#1565c0'}]}>Utilidad</Text>
          </View>
          {[0, 1, 2, 3].map(idx => (
            <View key={idx} style={styles.tableRow}>
              <Text style={styles.tableCol}>Semana {idx + 1}</Text>
              <Text style={[styles.tableCol, { color:'#388e3c'}]}>{ingresosPorSemana[idx]}</Text>
              <Text style={[styles.tableCol, { color:'#d32f2f'}]}>{egresosPorSemana[idx]}</Text>
              <Text style={[styles.tableCol, { color:'#1565c0'}]}>{utilidadPorSemana[idx]}</Text>
            </View>
          ))}
        </View>

        {/* Gráfica pastel utilidad/egresos */}
        <Text style={styles.chartTitle}>Utilidad y Egresos Totales</Text>
        <PieChart
          data={dataPieUtilidad}
          width={screenWidth}
          height={180}
          chartConfig={{
            backgroundColor: '#FFF',
            backgroundGradientFrom: '#FFF',
            backgroundGradientTo: '#FFF',
            decimalPlaces: 0,
            color: (opacity = 1) => `rgba(25, 118, 210, ${opacity})`,
            labelColor: () => '#1976D2',
            propsForBackgroundLines: { strokeDasharray: '', stroke: '#EEEEEE' },
            fillShadowGradient: '#1976D2',
            fillShadowGradientOpacity: 1,
            barPercentage: 0.7,
          }}
          accessor="population"
          backgroundColor="#fff"
          paddingLeft="16"
          absolute
        />
        <Text style={styles.pieCaption}>
          Utilidad: {utilidad} ({porcentajeUtilidad.toFixed(1)}%) | Egresos: {totalEgresos} ({porcentajeTotalEgresos.toFixed(1)}%)
        </Text>

        {/* Gráfica pastel original transacciones */}
        <Text style={styles.chartTitle}>Transacciones Totales</Text>
        <PieChart
          data={[
            {
              name: 'Egresos',
              population: egresos.length,
              color: '#d32f2f',
              legendFontColor: '#d32f2f',
              legendFontSize: 15,
            },
            {
              name: 'Ingresos',
              population: ingresos.length,
              color: '#388e3c',
              legendFontColor: '#388e3c',
              legendFontSize: 15,
            },
          ]}
          width={screenWidth}
          height={180}
          chartConfig={{
            backgroundColor: '#FFF',
            backgroundGradientFrom: '#FFF',
            backgroundGradientTo: '#FFF',
            decimalPlaces: 0,
            color: (opacity = 1) => `rgba(25, 118, 210, ${opacity})`,
            labelColor: () => '#1976D2',
            propsForBackgroundLines: { strokeDasharray: '', stroke: '#EEEEEE' },
            fillShadowGradient: '#1976D2',
            fillShadowGradientOpacity: 1,
            barPercentage: 0.7,
          }}
          accessor="population"
          backgroundColor="#fff"
          paddingLeft="16"
          absolute
        />
        <Text style={styles.pieCaption}>
          Egresos: {egresos.length} ({porcentajeEgresos.toFixed(1)}%) | Ingresos: {ingresos.length} ({porcentajeIngresos.toFixed(1)}%)
        </Text>
      </View>
    );
  }

  return null;
};

const styles = StyleSheet.create({
  chartTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#1565c0',
    marginBottom: 8,
    textAlign: 'left',
  },
  tableContainer: {
    marginVertical: 12,
    borderRadius: 9,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: '#e0e0e0',
    backgroundColor: '#f8f8f8',
  },
  tableRowHeader: {
    flexDirection: 'row',
    backgroundColor: '#eeeeee',
    borderBottomWidth: 1,
    borderColor: '#e0e0e0',
  },
  tableHeaderCol: {
    flex: 1,
    fontWeight: 'bold',
    padding: 8,
    color: '#1976D2',
    textAlign: 'center',
  },
  tableRow: {
    flexDirection: 'row',
    borderTopWidth: 1,
    borderColor: '#e0e0e0',
  },
  tableCol: {
    flex: 1,
    padding: 8,
    textAlign: 'center',
    fontSize: 16,
  },
  pieCaption: {
    textAlign: 'center',
    fontSize: 15,
    color: '#444',
    marginVertical: 6,
  },
});

export default Graficas;
