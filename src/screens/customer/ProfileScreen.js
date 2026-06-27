import React, { useState } from 'react';
import { StyleSheet, Text, View, ScrollView, Image, Pressable, TextInput } from 'react-native';
import Ionicons from '../../components/HumanIcon';
import Colors from '../../constants/Colors';
import Strings from '../../constants/Strings';
import CustomButton from '../../components/CustomButton';
import { useAuth } from '../../hooks/useAuth';
import { useTheme } from '../../hooks/useTheme';
import { showConfirm, showAlert } from '../../utils/confirmDialog';

export const ProfileScreen = ({ navigation }) => {
  const { user, switchRole, logout, updateProfile } = useAuth();
  const { theme } = useTheme();
  const styles = createStyles(theme);
  
  const [isEditing, setIsEditing] = useState(false);
  const [name, setName] = useState(user?.name || '');
  const [phone, setPhone] = useState(user?.phone || '');
  const [address, setAddress] = useState(user?.address || '');
  
  const [saving, setSaving] = useState(false);

  const handleSave = async () => {
    if (!name.trim()) {
      showAlert('Validation Error', 'Name cannot be empty.');
      return;
    }
    setSaving(true);
    try {
      await updateProfile({
        name: name.trim(),
        phone: phone.trim(),
        address: address.trim(),
      });
      setIsEditing(false);
    } catch (err) {
      showAlert('Update Failed', err.message);
    } finally {
      setSaving(false);
    }
  };

  const handleRoleToggle = async () => {
    const ok = await showConfirm(
      'Switch App Mode?',
      'Switch to Provider Dashboard to accept jobs?',
      'Switch',
      'Cancel'
    );
    if (ok) await switchRole();
  };

  const handleLogout = async () => {
    const ok = await showConfirm(
      'Log Out?',
      'Are you sure you want to log out of Servicely?',
      'Logout',
      'Cancel'
    );
    if (ok) await logout();
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
      {/* Header Info */}
      <View style={styles.profileBox}>
        <Image source={{ uri: user?.avatar }} style={styles.avatar} />
        
        {!isEditing ? (
          <>
            <Text style={styles.name}>{user?.name}</Text>
            <Text style={styles.email}>{user?.email}</Text>
            <Pressable style={styles.editBtn} onPress={() => setIsEditing(true)}>
              <Ionicons name="create-outline" size={14} color={Colors.primary} />
              <Text style={styles.editBtnText}>Edit Profile</Text>
            </Pressable>
          </>
        ) : (
          <View style={styles.editForm}>
            <TextInput
              style={styles.textInput}
              value={name}
              onChangeText={setName}
              placeholder="Full Name"
              placeholderTextColor={Colors.gray400}
            />
            <TextInput
              style={styles.textInput}
              value={phone}
              onChangeText={setPhone}
              placeholder="Phone Number"
              keyboardType="phone-pad"
              placeholderTextColor={Colors.gray400}
            />
            <TextInput
              style={styles.textInput}
              value={address}
              onChangeText={setAddress}
              placeholder="Delivery Address"
              placeholderTextColor={Colors.gray400}
            />
            
            <View style={styles.editBtnRow}>
              <Pressable style={[styles.formBtn, styles.btnCancel]} onPress={() => setIsEditing(false)}>
                <Text style={styles.btnCancelText}>Cancel</Text>
              </Pressable>
              <Pressable style={[styles.formBtn, styles.btnSave]} onPress={handleSave}>
                <Text style={styles.btnSaveText}>{saving ? 'Saving...' : 'Save'}</Text>
              </Pressable>
            </View>
          </View>
        )}
      </View>

      {/* Switch Mode Card */}
      <View style={styles.menuGroup}>
        <Pressable style={styles.switchCard} onPress={handleRoleToggle}>
          <View style={styles.switchIconBox}>
            <Ionicons name="swap-horizontal" size={20} color={Colors.white} />
          </View>
          <View style={styles.switchTextInfo}>
            <Text style={styles.switchTitle}>Become a Service Provider</Text>
            <Text style={styles.switchDesc}>Switch your active interface to accept jobs.</Text>
          </View>
          <Ionicons name="chevron-forward" size={18} color={Colors.gray500} />
        </Pressable>
      </View>

      {/* Menu Settings */}
      <View style={styles.menuGroup}>
        <Pressable style={styles.menuItem} onPress={() => navigation.navigate('Settings')}>
          <View style={styles.menuLabelCol}>
            <Ionicons name="settings-outline" size={20} color={Colors.gray600} />
            <Text style={styles.menuLabel}>App Settings</Text>
          </View>
          <Ionicons name="chevron-forward" size={16} color={Colors.gray400} />
        </Pressable>

        <Pressable style={styles.menuItem} onPress={() => showAlert('Help & Support', 'Email us at support@servicely.com for assistance.')}>
          <View style={styles.menuLabelCol}>
            <Ionicons name="help-circle-outline" size={20} color={Colors.gray600} />
            <Text style={styles.menuLabel}>Help & Support</Text>
          </View>
          <Ionicons name="chevron-forward" size={16} color={Colors.gray400} />
        </Pressable>

        <Pressable style={styles.menuItem} onPress={() => navigation.navigate('PrivacyPolicy')}>
          <View style={styles.menuLabelCol}>
            <Ionicons name="shield-checkmark-outline" size={20} color={Colors.gray600} />
            <Text style={styles.menuLabel}>Privacy Policy</Text>
          </View>
          <Ionicons name="chevron-forward" size={16} color={Colors.gray400} />
        </Pressable>

        <Pressable style={styles.menuItem} onPress={() => navigation.navigate('Terms')}>
          <View style={styles.menuLabelCol}>
            <Ionicons name="document-text-outline" size={20} color={Colors.gray600} />
            <Text style={styles.menuLabel}>Terms of Service</Text>
          </View>
          <Ionicons name="chevron-forward" size={16} color={Colors.gray400} />
        </Pressable>
      </View>

      {/* Logout button */}
      <CustomButton
        title={Strings.logoutButton}
        onPress={handleLogout}
        type="danger"
        style={styles.logoutBtn}
      />
    </ScrollView>
  );
};

const createStyles = (theme) =>
  StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.background,
  },
  scrollContent: {
    paddingBottom: 40,
  },
  profileBox: {
    backgroundColor: theme.card,
    alignItems: 'center',
    paddingVertical: 30,
    paddingHorizontal: 24,
    borderBottomWidth: 1,
    borderBottomColor: theme.border,
  },
  avatar: {
    width: 88,
    height: 88,
    borderRadius: 44,
    backgroundColor: theme.inputBg,
    marginBottom: 12,
  },
  name: {
    fontSize: 20,
    fontWeight: '800',
    color: theme.text,
  },
  email: {
    fontSize: 13,
    color: theme.textMuted,
    marginTop: 4,
  },
  editBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 10,
    backgroundColor: Colors.primaryBackground,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 8,
    gap: 4,
  },
  editBtnText: {
    fontSize: 12,
    color: Colors.primary,
    fontWeight: '700',
  },
  editForm: {
    width: '100%',
    marginTop: 10,
  },
  textInput: {
    height: 44,
    borderWidth: 1.5,
    borderColor: theme.border,
    borderRadius: 10,
    paddingHorizontal: 12,
    fontSize: 14,
    color: theme.text,
    marginBottom: 10,
    backgroundColor: theme.inputBg,
  },
  editBtnRow: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: 10,
    marginTop: 6,
  },
  formBtn: {
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
  },
  btnCancel: {
    backgroundColor: Colors.gray200,
  },
  btnCancelText: {
    color: Colors.gray700,
    fontWeight: '600',
    fontSize: 13,
  },
  btnSave: {
    backgroundColor: Colors.primary,
  },
  btnSaveText: {
    color: Colors.white,
    fontWeight: '700',
    fontSize: 13,
  },
  menuGroup: {
    backgroundColor: theme.card,
    marginTop: 12,
    borderBottomWidth: 1,
    borderBottomColor: theme.border,
  },
  switchCard: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 18,
    backgroundColor: theme.card,
  },
  switchIconBox: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: Colors.secondary,
    justifyContent: 'center',
    alignItems: 'center',
  },
  switchTextInfo: {
    flex: 1,
    marginLeft: 14,
  },
  switchTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: theme.text,
  },
  switchDesc: {
    fontSize: 11,
    color: theme.textMuted,
    marginTop: 2,
  },
  menuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 14,
    paddingHorizontal: 20,
    borderBottomWidth: 1,
    borderBottomColor: theme.border,
  },
  menuLabelCol: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  menuLabel: {
    fontSize: 14,
    color: theme.text,
    fontWeight: '600',
  },
  logoutBtn: {
    margin: 24,
  },
});

export default ProfileScreen;
