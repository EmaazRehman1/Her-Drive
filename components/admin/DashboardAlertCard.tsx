import { View, Text, StyleSheet } from 'react-native';

interface DashboardAlertCardProps {
  title: string;
  description: string;
  severity: 'low' | 'medium' | 'high';
  icon: React.ReactNode;
}

export function DashboardAlertCard({
  title,
  description,
  severity,
  icon
}: DashboardAlertCardProps) {
  const getSeverityColor = () => {
    switch (severity) {
      case 'low':
        return '#34C759';
      case 'medium':
        return '#FF9500';
      case 'high':
        return '#FF3B30';
      default:
        return '#757575';
    }
  };

  return (
    <View style={[styles.container, { borderColor: getSeverityColor() }]}>
      <View style={styles.header}>
        {icon}
        <View style={[styles.severityIndicator, { backgroundColor: getSeverityColor() }]} />
      </View>
      
      <Text style={styles.title}>{title}</Text>
      <Text style={styles.description}>{description}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 16,
    width: '48%',
    marginBottom: 16,
    borderLeftWidth: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 3,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  severityIndicator: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  title: {
    fontSize: 16,
    fontWeight: '600',
    color: '#212121',
    marginBottom: 8,
  },
  description: {
    fontSize: 14,
    color: '#757575',
    lineHeight: 20,
  },
});