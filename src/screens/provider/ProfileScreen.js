import React, { useState } from 'react';
import { StyleSheet, Text, View, ScrollView, Image, Pressable, TextInput } from 'react-native';
import Ionicons from '../../components/HumanIcon';
import Colors from '../../constants/Colors';
import Strings from '../../constants/Strings';
import CustomButton from '../../components/CustomButton';
import { useAuth } from '../../hooks/useAuth';
import { useTheme } from '../../hooks/useTheme';
import { CATEGORIES } from '../../services/mockDb';
import { showConfirm, showAlert } from '../../utils/confirmDialog';

export const ProfileScreen = () => {
  const { user, switchRole, logout, updateProfile } = useAuth();
  const { theme } = useTheme();
  const styles = createStyles(theme);

  const [isEditing, setIsEditing] = useState(false);
  const [name, setName] = useState(user?.name || '');
  const [bio, setBio] = useState(user?.bio || '');
  const [rate, setRate] = useState(String(user?.rate || '35'));
  const [selectedSkills, setSelectedSkills] = useState(user?.skills || []);
  const [saving, setSaving] = useState(false);

  const toggleSkill = (skillId) => {
    setSelectedSkills(prev =>
      prev.includes(skillId) ? prev.filter(s => s !== skillId) : [...prev, skillId]
    );
  };

  const handleSave = async () => {
    if (!name.trim()) {
      showAlert('Validation Error', 'Name cannot be empty.');
      return;
    }
    if (selectedSkills.length === 0) {
      showAlert('Validation Error', 'Please select at least one skill category.');
      return;
    }
    const rateNum = Number(rate);
    if (isNaN(rateNum) || rateNum <= 0) {
      showAlert('Validation Error', 'Please enter a valid hourly rate.');
      return;
    }
    setSaving(true);
    try {
      await updateProfile({ name: name.trim(), bio: bio.trim(), rate: rateNum, skills: selectedSkills });
      setIsEditing(false);
    } catch (err) {
      showAlert('Update Failed', err.message);
    } finally {
      setSaving(false);
    }
  };

  const handleRoleToggle = async () => {
    const ok = await showConfirm(
      'Switch to Customer?',
      'Switch back to the Customer dashboard to browse and book services.',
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

  const skillNames = user?.skills
    ?.map(s => CATEGORIES.find(c => c.id === s)?.name)
    .filter(Boolean)
    .join(', ');

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
      {/* Profile Header */}
      <View style={styles.profileBox}>
        <Image source={{ uri: user?.avatar }} style={styles.avatar} />

        {!isEditing ? (
          <>
            <Text style={styles.name}>{user?.name}</Text>
            <Text style={styles.specialty}>{skillNames || 'No skills set'}</Text>
            <Text style={styles.rate}>
              Rate: <Text style={styles.rateVal}>${user?.rate}</Text>/hr
            </Text>
            {user?.bio ? (
              <Text style={styles.bio}>{user.bio}</Text>
            ) : null}
            <View style={styles.statsRow}>
              <View style={styles.statBox}>
                <Text style={styles.statNum}>{user?.reviewsCount || 0}</Text>
                <Text style={styles.statLabel}>Jobs</Text>
              </View>
              <View style={styles.statDivider} />
              <View style={styles.statBox}>
                <Text style={styles.statNum}>{(user?.rating || 5.0).toFixed(1)} ★</Text>
                <Text style={styles.statLabel}>Rating</Text>
              </View>
              <View style={styles.statDivider} />
              <View style={styles.statBox}>
                <Text style={styles.statNum}>${(user?.earnings || 0).toFixed(0)}</Text>
                <Text style={styles.statLabel}>Earned</Text>
              </View>
            </View>
            <Pressable style={styles.editBtn} onPress={() => setIsEditing(true)}>
              <Ionicons name="create-outline" size={14} color={Colors.secondary} />
              <Text style={styles.editBtnText}>Edit Business Info</Text>
            </Pressable>
          </>
        ) : (
          <View style={styles.editForm}>
            <Text style={styles.label}>Professional Name</Text>
            <TextInput
              style={styles.textInput}
              value={name}
              onChangeText={setName}
              placeholder="Name"
              placeholderTextColor={Colors.gray400}
            />

            <Text style={styles.label}>Hourly Rate ($/hr)</Text>
            <TextInput
              style={styles.textInput}
              value={rate}
              onChangeText={setRate}
              placeholder="e.g. 35"
              keyboardType="numeric"
              placeholderTextColor={Colors.gray400}
            />

            <Text style={styles.label}>Professional Bio</Text>
            <TextInput
              style={[styles.textInput, { height: 80, textAlignVertical: 'top', paddingVertical: 8 }]}
              value={bio}
              onChangeText={setBio}
              placeholder="Tell clients about your experience..."
              multiline
              numberOfLines={3}
              placeholderTextColor={Colors.gray400}
            />

            <Text style={styles.label}>Skills (Select All That Apply)</Text>
            <View style={styles.skillsContainer}>
              {CATEGORIES.map((cat) => {
                const isChecked = selectedSkills.includes(cat.id);
                return (
                  <Pressable
                    key={cat.id}
                    style={[styles.skillItem, isChecked && styles.skillItemChecked]}
                    onPress={() => toggleSkill(cat.id)}
                  >
                    <Text style={[styles.skillItemText, isChecked && styles.skillItemTextChecked]}>
                      {cat.name}
                    </Text>
                  </Pressable>
                );
              })}
            </View>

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

      {/* Switch Mode */}
      <View style={styles.menuGroup}>
        <Pressable style={styles.switchCard} onPress={handleRoleToggle}>
          <View style={[styles.switchIconBox, { backgroundColor: Colors.primary }]}>
            <Ionicons name="swap-horizontal" size={20} color={Colors.white} />
          </View>
          <View style={styles.switchTextInfo}>
            <Text style={styles.switchTitle}>Switch to Customer Mode</Text>
            <Text style={styles.switchDesc}>Browse categories and book services.</Text>
          </View>
          <Ionicons name="chevron-forward" size={18} color={theme.textMuted} />
        </Pressable>
      </View>

      {/* Menu Links */}
      <View style={styles.menuGroup}>
        <Pressable style={styles.menuItem} onPress={() => showAlert('Bank Account', 'Direct deposit managed by Servicely Pay.')}>
          <View style={styles.menuLabelCol}>
            <Ionicons name="card-outline" size={20} color={theme.textSecondary} />
            <Text style={styles.menuLabel}>Linked Bank Details</Text>
          </View>
          <Ionicons name="chevron-forward" size={16} color={theme.textMuted} />
        </Pressable>

        <Pressable style={styles.menuItem} onPress={() => showAlert('Tax Documents', 'Form 1099-NEC statements available at year end.')}>
          <View style={styles.menuLabelCol}>
            <Ionicons name="document-text-outline" size={20} color={theme.textSecondary} />
            <Text style={styles.menuLabel}>Tax Documents</Text>
          </View>
          <Ionicons name="chevron-forward" size={16} color={theme.textMuted} />
        </Pressable>

        <Pressable style={styles.menuItem} onPress={() => showAlert('Help & Support', 'Email us at support@servicely.com')}>
          <View style={styles.menuLabelCol}>
            <Ionicons name="help-circle-outline" size={20} color={theme.textSecondary} />
            <Text style={styles.menuLabel}>Help & Support</Text>
          </View>
          <Ionicons name="chevron-forward" size={16} color={theme.textMuted} />
        </Pressable>
      </View>

      {/* Logout */}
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
    specialty: {
      fontSize: 13,
      color: theme.textSecondary,
      marginTop: 4,
      textAlign: 'center',
    },
    rate: {
      fontSize: 13,
      color: theme.textMuted,
      marginTop: 4,
    },
    rateVal: {
      fontWeight: '800',
      color: Colors.secondary,
      fontSize: 15,
    },
    bio: {
      fontSize: 12,
      color: theme.textMuted,
      marginTop: 8,
      textAlign: 'center',
      lineHeight: 18,
      paddingHorizontal: 8,
    },
    statsRow: {
      flexDirection: 'row',
      alignItems: 'center',
      backgroundColor: theme.inputBg,
      borderRadius: 12,
      padding: 12,
      marginTop: 14,
      marginBottom: 4,
      width: '100%',
    },
    statBox: {
      flex: 1,
      alignItems: 'center',
    },
    statNum: {
      fontSize: 15,
      fontWeight: '800',
      color: theme.text,
    },
    statLabel: {
      fontSize: 11,
      color: theme.textMuted,
      marginTop: 2,
    },
    statDivider: {
      width: 1,
      height: 32,
      backgroundColor: theme.border,
    },
    editBtn: {
      flexDirection: 'row',
      alignItems: 'center',
      marginTop: 12,
      backgroundColor: Colors.secondaryBackground,
      paddingHorizontal: 14,
      paddingVertical: 8,
      borderRadius: 8,
      gap: 4,
    },
    editBtnText: {
      fontSize: 12,
      color: Colors.secondary,
      fontWeight: '700',
    },
    editForm: {
      width: '100%',
      marginTop: 10,
    },
    label: {
      fontSize: 12,
      color: theme.textSecondary,
      fontWeight: '700',
      marginBottom: 4,
      marginTop: 8,
    },
    textInput: {
      borderWidth: 1.5,
      borderColor: theme.border,
      borderRadius: 10,
      paddingHorizontal: 12,
      paddingVertical: 10,
      fontSize: 14,
      color: theme.text,
      backgroundColor: theme.inputBg,
    },
    skillsContainer: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      gap: 8,
      marginVertical: 10,
    },
    skillItem: {
      borderWidth: 1.5,
      borderColor: theme.border,
      borderRadius: 8,
      paddingHorizontal: 12,
      paddingVertical: 6,
      backgroundColor: theme.inputBg,
    },
    skillItemChecked: {
      borderColor: Colors.secondary,
      backgroundColor: Colors.secondaryBackground,
    },
    skillItemText: {
      fontSize: 12,
      color: theme.textSecondary,
      fontWeight: '600',
    },
    skillItemTextChecked: {
      color: Colors.secondary,
    },
    editBtnRow: {
      flexDirection: 'row',
      justifyContent: 'flex-end',
      gap: 10,
      marginTop: 14,
    },
    formBtn: {
      paddingVertical: 8,
      paddingHorizontal: 18,
      borderRadius: 8,
    },
    btnCancel: {
      backgroundColor: theme.inputBg,
      borderWidth: 1,
      borderColor: theme.border,
    },
    btnCancelText: {
      color: theme.textSecondary,
      fontWeight: '600',
      fontSize: 13,
    },
    btnSave: {
      backgroundColor: Colors.secondary,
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
    },
    switchIconBox: {
      width: 40,
      height: 40,
      borderRadius: 12,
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
