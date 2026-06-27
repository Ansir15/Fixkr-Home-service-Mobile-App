import React from 'react';
import { StyleSheet, Text, View, ScrollView } from 'react-native';
import Ionicons from '../../components/HumanIcon';
import Colors from '../../constants/Colors';
import { useTheme } from '../../hooks/useTheme';

const Section = ({ title, children, theme }) => (
  <View style={{ marginBottom: 20 }}>
    <Text style={{ fontSize: 15, fontWeight: '800', color: theme.text, marginBottom: 8 }}>{title}</Text>
    <Text style={{ fontSize: 13, color: theme.textSecondary, lineHeight: 21 }}>{children}</Text>
  </View>
);

export const TermsScreen = () => {
  const { theme } = useTheme();
  const styles = createStyles(theme);

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <View style={styles.header}>
        <View style={styles.iconBg}>
          <Ionicons name="document-text" size={36} color={Colors.primary} />
        </View>
        <Text style={styles.title}>Terms of Service</Text>
        <Text style={styles.subtitle}>Last updated: June 2026</Text>
      </View>

      <Section title="1. Acceptance of Terms" theme={theme}>
        By accessing or using Servicely, you agree to be bound by these Terms of Service. If you do not agree, please do not use the app.
      </Section>

      <Section title="2. Services" theme={theme}>
        Servicely connects customers with independent home service providers. We do not directly perform services. Providers are responsible for the quality and completion of their work.
      </Section>

      <Section title="3. Bookings & Payments" theme={theme}>
        When you book a service, you agree to provide accurate address and contact information. Pricing shown in the app is an estimate. Final charges may vary based on service scope.
      </Section>

      <Section title="4. Cancellations" theme={theme}>
        You may cancel a pending booking at any time from the Bookings tab. Cancellations after a provider has accepted may be subject to a cancellation fee.
      </Section>

      <Section title="5. User Conduct" theme={theme}>
        You agree to treat service providers with respect and provide a safe working environment. Harassment, fraud, or misuse of the platform will result in account termination.
      </Section>

      <Section title="6. Limitation of Liability" theme={theme}>
        Servicely is not liable for damages arising from services performed by third-party providers. Disputes should be resolved directly with the provider or through our support team.
      </Section>

      <Section title="7. Contact" theme={theme}>
        Questions about these terms? Email legal@servicely.com or support@servicely.com.
      </Section>
    </ScrollView>
  );
};

const createStyles = (theme) =>
  StyleSheet.create({
    container: { flex: 1, backgroundColor: theme.background },
    content: { padding: 24, paddingBottom: 40 },
    header: { alignItems: 'center', marginBottom: 32, paddingBottom: 24, borderBottomWidth: 1, borderBottomColor: theme.border },
    iconBg: { width: 72, height: 72, borderRadius: 36, backgroundColor: Colors.primaryBackground, justifyContent: 'center', alignItems: 'center', marginBottom: 16 },
    title: { fontSize: 24, fontWeight: '800', color: theme.text },
    subtitle: { fontSize: 13, color: theme.textMuted, marginTop: 4 },
  });

export default TermsScreen;
