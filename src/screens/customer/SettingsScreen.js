import React, { useState } from 'react';
import { StyleSheet, Text, View, Switch, Pressable, Alert } from 'react-native';
import Ionicons from '../../components/HumanIcon';
import { useTheme } from '../../hooks/useTheme';

export const SettingsScreen = () => {
  const { isDark, toggleTheme, theme } = useTheme();
  const [notifications, setNotifications] = useState(true);
  const [location, setLocation] = useState(true);

  const styles = createStyles(theme);

  return (
    <View style={styles.container}>
      <View style={styles.group}>
        <Text style={styles.groupHeader}>Preferences</Text>

        <View style={styles.row}>
          <View style={styles.labelCol}>
            <Ionicons name="moon-outline" size={20} color={theme.textSecondary} />
            <View style={styles.textCol}>
              <Text style={styles.label}>Dark Theme</Text>
              <Text style={styles.desc}>Toggle application colors dark scheme</Text>
            </View>
          </View>
          <Switch
            value={isDark}
            onValueChange={toggleTheme}
            trackColor={{ false: theme.border, true: theme.primaryLight }}
            thumbColor={isDark ? theme.primary : theme.gray100}
          />
        </View>

        <View style={styles.row}>
          <View style={styles.labelCol}>
            <Ionicons name="notifications-outline" size={20} color={theme.textSecondary} />
            <View style={styles.textCol}>
              <Text style={styles.label}>Push Notifications</Text>
              <Text style={styles.desc}>Receive booking alerts and warnings</Text>
            </View>
          </View>
          <Switch
            value={notifications}
            onValueChange={setNotifications}
            trackColor={{ false: theme.border, true: theme.primaryLight }}
            thumbColor={notifications ? theme.primary : theme.gray100}
          />
        </View>

        <View style={styles.row}>
          <View style={styles.labelCol}>
            <Ionicons name="location-outline" size={20} color={theme.textSecondary} />
            <View style={styles.textCol}>
              <Text style={styles.label}>Location Access</Text>
              <Text style={styles.desc}>Share location to match nearby professionals</Text>
            </View>
          </View>
          <Switch
            value={location}
            onValueChange={setLocation}
            trackColor={{ false: theme.border, true: theme.primaryLight }}
            thumbColor={location ? theme.primary : theme.gray100}
          />
        </View>
      </View>

      <View style={styles.group}>
        <Text style={styles.groupHeader}>System Info</Text>

        <Pressable
          style={styles.rowItem}
          onPress={() => Alert.alert('App Version', 'Servicely v1.0.0 (Simulated Build)')}
        >
          <Text style={styles.infoLabel}>App Version</Text>
          <Text style={styles.infoVal}>1.0.0</Text>
        </Pressable>

        <Pressable
          style={styles.rowItem}
          onPress={() => Alert.alert('Developer Logs', 'Clean local storage and DB config.')}
        >
          <Text style={styles.infoLabel}>Device Sandbox</Text>
          <Text style={styles.infoVal}>Expo SDK 54</Text>
        </Pressable>
      </View>
    </View>
  );
};

const createStyles = (theme) =>
  StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: theme.background,
    },
    group: {
      backgroundColor: theme.card,
      marginTop: 12,
      borderBottomWidth: 1,
      borderBottomColor: theme.border,
      paddingHorizontal: 20,
    },
    groupHeader: {
      fontSize: 13,
      fontWeight: '800',
      color: theme.textMuted,
      textTransform: 'uppercase',
      marginTop: 16,
      marginBottom: 8,
    },
    row: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      paddingVertical: 14,
      borderBottomWidth: 1,
      borderBottomColor: theme.border,
    },
    rowItem: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      paddingVertical: 14,
      borderBottomWidth: 1,
      borderBottomColor: theme.border,
    },
    labelCol: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 12,
      flex: 1,
    },
    textCol: {
      flex: 1,
    },
    label: {
      fontSize: 14,
      color: theme.text,
      fontWeight: '600',
    },
    desc: {
      fontSize: 11,
      color: theme.textMuted,
      marginTop: 2,
    },
    infoLabel: {
      fontSize: 14,
      color: theme.text,
      fontWeight: '600',
    },
    infoVal: {
      fontSize: 13,
      color: theme.textMuted,
      fontWeight: '500',
    },
  });

export default SettingsScreen;
