import React from 'react';
import { StyleSheet, Text, View, ScrollView } from 'react-native';
import Ionicons from '../../components/HumanIcon';
import Colors from '../../constants/Colors';
import { useTheme } from '../../hooks/useTheme';

const Section = ({ title, children, theme }) => (
  <View style={{ marginBottom: 20 }}>
    <Text style={{ fontSize: 15, fontWeight: '800', color: theme.text, marginBottom: 8 }}>
      {title}
    </Text>
    <Text style={{ fontSize: 13, color: theme.textSecondary, lineHeight: 21 }}>
      {children}
    </Text>
  </View>
);

export const PrivacyPolicyScreen = () => {
  const { theme } = useTheme();
  const styles = createStyles(theme);

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
      {/* Header */}
      <View style={styles.header}>
        <View style={styles.iconBg}>
          <Ionicons name="shield-checkmark" size={36} color={Colors.primary} />
        </View>
        <Text style={styles.title}>Privacy Policy</Text>
        <Text style={styles.subtitle}>Last updated: June 2026</Text>
      </View>

      <Section title="1. Information We Collect" theme={theme}>
        We collect information you provide directly such as your name, email address, phone number, and service address when you register. We also collect usage data including bookings, interactions with providers, and app activity to improve service quality.
      </Section>

      <Section title="2. How We Use Your Information" theme={theme}>
        Your information is used to:
        {'\n\n'}• Connect you with service providers in your area
        {'\n'}• Process and track your booking requests
        {'\n'}• Send notifications about booking status updates
        {'\n'}• Improve app performance and personalize your experience
        {'\n'}• Respond to customer support inquiries
      </Section>

      <Section title="3. Data Sharing" theme={theme}>
        We only share your information with service providers when you make a booking. Your address and contact details are shared with the assigned provider to fulfill the service. We do not sell your personal data to third parties.
      </Section>

      <Section title="4. Data Security" theme={theme}>
        We implement industry-standard security measures to protect your personal information. Data is stored securely on your device using encrypted local storage. We regularly review our security practices to ensure your data stays safe.
      </Section>

      <Section title="5. Your Rights" theme={theme}>
        You have the right to:
        {'\n\n'}• Access the personal data we hold about you
        {'\n'}• Update or correct your information via Profile settings
        {'\n'}• Delete your account and associated data
        {'\n'}• Opt out of non-essential notifications
      </Section>

      <Section title="6. Cookies & Tracking" theme={theme}>
        This app does not use browser cookies. We may collect anonymized analytics data to understand how users interact with the app. This data cannot be used to identify you personally.
      </Section>

      <Section title="7. Children's Privacy" theme={theme}>
        Servicely is not directed at children under 13. We do not knowingly collect personal information from children. If you believe a child has provided us with personal information, please contact us immediately.
      </Section>

      <Section title="8. Contact Us" theme={theme}>
        If you have any questions about this Privacy Policy or how we handle your data, please contact us at:
        {'\n\n'}Email: privacy@servicely.com
        {'\n'}Support: support@servicely.com
        {'\n'}Website: www.servicely.com
      </Section>

      <View style={styles.footer}>
        <Text style={styles.footerText}>
          By using Servicely, you agree to this Privacy Policy. We may update this policy periodically and will notify you of significant changes.
        </Text>
      </View>
    </ScrollView>
  );
};

const createStyles = (theme) =>
  StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: theme.background,
    },
    content: {
      padding: 24,
      paddingBottom: 40,
    },
    header: {
      alignItems: 'center',
      marginBottom: 32,
      paddingBottom: 24,
      borderBottomWidth: 1,
      borderBottomColor: theme.border,
    },
    iconBg: {
      width: 72,
      height: 72,
      borderRadius: 36,
      backgroundColor: Colors.primaryBackground,
      justifyContent: 'center',
      alignItems: 'center',
      marginBottom: 16,
    },
    title: {
      fontSize: 24,
      fontWeight: '800',
      color: theme.text,
    },
    subtitle: {
      fontSize: 13,
      color: theme.textMuted,
      marginTop: 4,
    },
    footer: {
      backgroundColor: theme.card,
      borderRadius: 12,
      padding: 16,
      borderWidth: 1,
      borderColor: theme.border,
      marginTop: 8,
    },
    footerText: {
      fontSize: 12,
      color: theme.textMuted,
      lineHeight: 18,
      textAlign: 'center',
      fontStyle: 'italic',
    },
  });

export default PrivacyPolicyScreen;
