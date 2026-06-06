import React, { useState, useEffect, useCallback } from 'react';
import {
  StyleSheet,
  View,
  Text,
  FlatList,
  TouchableOpacity,
  RefreshControl,
  Platform,
  Modal,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useFocusEffect, useRouter } from 'expo-router';
import { useResponsive, CONTENT_MAX_WIDTH } from '../src/utils/responsive';
import { Plus, Trash2, FileText, Music, Clock, Settings, MoreVertical, Share2 } from 'lucide-react-native';
import { getTests, deleteTest } from '../src/utils/storage';
import { exportTestAsHtml } from '../src/utils/exportTest';
import { showAlert } from '../src/utils/alert';
import { LinearGradient } from 'expo-linear-gradient';

export default function HomeScreen() {
  const router = useRouter();
  const { horizontalPadding, width, fabBottom, titleSize, isCompact } = useResponsive();
  const contentWidth = Math.min(width, CONTENT_MAX_WIDTH);
  const [tests, setTests] = useState([]);
  const [refreshing, setRefreshing] = useState(false);
  const [selectedTest, setSelectedTest] = useState(null);
  const [showMenu, setShowMenu] = useState(false);

  const loadTests = async () => {
    const data = await getTests();
    setTests(data);
  };

  useEffect(() => {
    loadTests();
  }, []);

  useFocusEffect(
    useCallback(() => {
      loadTests();
    }, [])
  );

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await loadTests();
    setRefreshing(false);
  }, []);

  const handleExport = async (test) => {
    if (!test) return;
    await exportTestAsHtml(test);
  };

  const handleDelete = (id) => {
    showAlert(
      'Delete',
      'Are you sure you want to delete this test?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            await deleteTest(id);
            loadTests();
          },
        },
      ]
    );
  };

  const showAppInfo = () => {
    showAlert(
      'ListenCraft',
      'Create listening tests, attach audio, add questions, and export as a standalone interactive HTML test.'
    );
  };

  const renderItem = ({ item }) => (
    <TouchableOpacity
      activeOpacity={0.7}
      style={[styles.card, { maxWidth: contentWidth, alignSelf: 'center', width: '100%' }]}
      onPress={() => router.push({
        pathname: '/builder/[id]',
        params: { id: item.id }
      })}
    >
      <View style={styles.cardHeader}>
        <View style={styles.cardTitleContainer}>
          <Text style={styles.cardTitle} numberOfLines={2}>
            {item.title || 'Untitled Test'}
          </Text>
          <Text style={styles.dateText}>
            {new Date(item.id).toLocaleDateString()}
          </Text>
        </View>
        <TouchableOpacity
          style={styles.moreBtn} 
          onPress={(event) => {
            event.stopPropagation();
            setSelectedTest(item);
            setShowMenu(true);
          }}
        >
          <MoreVertical size={20} color="#7a9cc8" />
        </TouchableOpacity>
      </View>

      <View style={styles.cardFooter}>
        <View style={styles.badge}>
          <FileText size={14} color="#3d7fff" style={styles.badgeIcon} />
          <Text style={styles.badgeText}>{item.questions?.length || 0} questions</Text>
        </View>
        <View style={[styles.badge, { backgroundColor: 'rgba(0,214,143,0.1)' }]}>
          <Text style={[styles.badgeText, { color: '#00d68f' }]}>
            {item.questions?.reduce((a, b) => a + (parseInt(b.points) || 0), 0)} points
          </Text>
        </View>
        {item.audioName && (
          <View style={[styles.badge, { backgroundColor: 'rgba(255,170,0,0.1)' }]}>
            <Music size={14} color="#ffaa00" style={styles.badgeIcon} />
            <Text style={[styles.badgeText, { color: '#ffaa00' }]} numberOfLines={1}>
              Audio
            </Text>
          </View>
        )}
      </View>
    </TouchableOpacity>
  );

  return (
    <View style={styles.container}>
      <SafeAreaView style={{ flex: 1 }} edges={['top', 'left', 'right']}>
        <FlatList
          data={tests}
          renderItem={renderItem}
          keyExtractor={(item) => item.id.toString()}
          contentContainerStyle={[
            styles.list,
            {
              paddingHorizontal: horizontalPadding,
              paddingBottom: 160 + fabBottom,
              maxWidth: contentWidth,
              alignSelf: 'center',
              width: '100%',
            },
          ]}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={onRefresh}
              tintColor="#3d7fff"
            />
          }
          ListHeaderComponent={
            <View style={[styles.header, { paddingHorizontal: 0, paddingTop: isCompact ? 16 : 24, paddingBottom: isCompact ? 20 : 32 }]}>
              <View style={{ flex: 1, marginRight: 12 }}>
                <Text style={[styles.welcomeText, { fontSize: titleSize }]}>ListenCraft</Text>
                <Text style={styles.subtitle}>Manage your listening tests</Text>
              </View>
              <TouchableOpacity style={styles.headerIcon} onPress={showAppInfo}>
                <Settings color="#7a9cc8" size={24} />
              </TouchableOpacity>
            </View>
          }
          ListEmptyComponent={
            <View style={styles.emptyState}>
              <View style={styles.emptyIconContainer}>
                <Clock size={48} color="rgba(61, 127, 255, 0.3)" />
              </View>
              <Text style={styles.emptyText}>No tests yet</Text>
              <Text style={styles.emptySubtext}>
                Click the button below to create your first listening test.
              </Text>
            </View>
          }
        />

        <TouchableOpacity
          activeOpacity={0.9}
          style={[
            styles.fabContainer,
            {
              left: horizontalPadding,
              right: horizontalPadding,
              bottom: fabBottom,
              maxWidth: Math.min(400, contentWidth),
              alignSelf: 'center',
            },
          ]}
          onPress={() => router.push({
            pathname: '/builder/[id]',
            params: { id: 'new' }
          })}
        >
          <LinearGradient
            colors={['#5B8DEF', '#3d7fff', '#6E5BFF']}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={styles.fab}
          >
            <Plus size={28} color="white" />
            <Text style={styles.fabText}>NEW TEST</Text>
          </LinearGradient>
        </TouchableOpacity>

        {/* Action Menu Modal */}
        <Modal
          visible={showMenu}
          transparent
          animationType="fade"
          onRequestClose={() => setShowMenu(false)}
        >
          <TouchableOpacity 
            style={styles.modalOverlay} 
            activeOpacity={1} 
            onPress={() => setShowMenu(false)}
          >
            <View style={styles.menuContent}>
              <Text style={styles.menuTitle} numberOfLines={1}>
                {selectedTest?.title || 'Test Actions'}
              </Text>

              <TouchableOpacity 
                style={styles.menuItem} 
                onPress={() => {
                  setShowMenu(false);
                  handleExport(selectedTest);
                }}
              >
                <Share2 size={20} color="#3d7fff" />
                <Text style={styles.menuItemText}>Export (HTML)</Text>
              </TouchableOpacity>

              <TouchableOpacity 
                style={styles.menuItem} 
                onPress={() => {
                  setShowMenu(false);
                  router.push({
                    pathname: '/builder/[id]',
                    params: { id: selectedTest?.id }
                  });
                }}
              >
                <FileText size={20} color="#e2ecff" />
                <Text style={styles.menuItemText}>Edit Test</Text>
              </TouchableOpacity>

              <TouchableOpacity 
                style={[styles.menuItem, { borderBottomWidth: 0 }]} 
                onPress={() => {
                  setShowMenu(false);
                  handleDelete(selectedTest?.id);
                }}
              >
                <Trash2 size={20} color="#ff4757" />
                <Text style={[styles.menuItemText, { color: '#ff4757' }]}>Delete</Text>
              </TouchableOpacity>
            </View>
          </TouchableOpacity>
        </Modal>
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0A0E1A',
  },
  header: {
    paddingTop: 28,
    paddingBottom: 36,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  welcomeText: {
    fontSize: 32,
    fontWeight: '800',
    color: '#F5F7FB',
    letterSpacing: -1,
  },
  subtitle: {
    fontSize: 15,
    color: '#7A8499',
    marginTop: 6,
    fontWeight: '500',
  },
  headerIcon: {
    width: 44,
    height: 44,
    borderRadius: 12,
    backgroundColor: 'rgba(255,255,255,0.04)',
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.06)',
  },
  list: {
    paddingBottom: 160,
  },
  card: {
    backgroundColor: '#111729',
    borderRadius: 20,
    padding: 22,
    marginBottom: 14,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.05)',
    boxShadow: '0px 1px 0px rgba(255,255,255,0.04) inset, 0px 12px 24px rgba(0,0,0,0.35)',
    elevation: 6,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 18,
  },
  cardTitleContainer: {
    flex: 1,
    marginRight: 16,
  },
  cardTitle: {
    fontSize: 19,
    fontWeight: '700',
    color: '#F5F7FB',
    lineHeight: 26,
    letterSpacing: -0.3,
  },
  dateText: {
    fontSize: 11,
    color: '#6B7388',
    marginTop: 8,
    fontWeight: '600',
    letterSpacing: 0.5,
  },
  moreBtn: {
    width: 36,
    height: 36,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(255,255,255,0.03)',
    borderRadius: 10,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.05)',
  },
  cardFooter: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  badge: {
    backgroundColor: 'rgba(61,127,255,0.10)',
    paddingHorizontal: 11,
    paddingVertical: 6,
    borderRadius: 8,
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: 'rgba(61,127,255,0.18)',
  },
  badgeIcon: {
    marginRight: 6,
  },
  badgeText: {
    color: '#7AA9FF',
    fontSize: 12,
    fontWeight: '700',
    letterSpacing: 0.2,
  },
  emptyState: {
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 80,
    paddingHorizontal: 48,
  },
  emptyIconContainer: {
    width: 88,
    height: 88,
    borderRadius: 24,
    backgroundColor: 'rgba(255,255,255,0.03)',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 28,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.06)',
  },
  emptyText: {
    color: '#F5F7FB',
    fontSize: 20,
    fontWeight: '700',
    textAlign: 'center',
    letterSpacing: -0.3,
  },
  emptySubtext: {
    color: '#7A8499',
    fontSize: 14,
    textAlign: 'center',
    marginTop: 10,
    lineHeight: 22,
    maxWidth: 280,
  },
  fabContainer: {
    position: 'absolute',
    bottom: 28,
    left: 24,
    right: 24,
    borderRadius: 16,
    overflow: 'hidden',
    elevation: 14,
    boxShadow: '0px 12px 32px rgba(61,127,255,0.45)',
  },
  fab: {
    height: 60,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
  },
  fabText: {
    color: 'white',
    fontSize: 15,
    fontWeight: '700',
    letterSpacing: 0.8,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(5,8,15,0.75)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  menuContent: {
    backgroundColor: '#111729',
    borderRadius: 18,
    width: '100%',
    maxWidth: 340,
    padding: 6,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.07)',
    boxShadow: '0px 24px 48px rgba(0,0,0,0.5)',
  },
  menuTitle: {
    color: '#6B7388',
    fontSize: 11,
    fontWeight: '700',
    padding: 16,
    paddingBottom: 12,
    textTransform: 'uppercase',
    letterSpacing: 1.2,
  },
  menuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 14,
    paddingHorizontal: 14,
    gap: 14,
    borderRadius: 12,
  },
  menuItemText: {
    color: '#E8ECF4',
    fontSize: 15,
    fontWeight: '600',
  },
});
