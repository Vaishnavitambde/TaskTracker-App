
import React, { useState, useEffect } from 'react';

import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
  StatusBar,
  Alert,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';

import AsyncStorage from '@react-native-async-storage/async-storage';

const STORAGE_KEY = '@task_tracker_tasks';

export default function App() {
  const [task, setTask] = useState('');
  const [tasks, setTasks] = useState([]);
  const [filter, setFilter] = useState('All');
  const [isLoaded, setIsLoaded] = useState(false);

  // Load saved tasks when app opens
  useEffect(() => {
    const loadTasks = async () => {
      try {
        const savedTasks = await AsyncStorage.getItem(STORAGE_KEY);

        if (savedTasks !== null) {
          setTasks(JSON.parse(savedTasks));
        }
      } catch (error) {
        console.log('Error loading tasks:', error);
      } finally {
        setIsLoaded(true);
      }
    };

    loadTasks();
  }, []);

  // Save tasks whenever the task list changes
  useEffect(() => {
    const saveTasks = async () => {
      if (!isLoaded) return;

      try {
        await AsyncStorage.setItem(
          STORAGE_KEY,
          JSON.stringify(tasks)
        );
      } catch (error) {
        console.log('Error saving tasks:', error);
      }
    };

    saveTasks();
  }, [tasks, isLoaded]);

  // Add a new task
  const addTask = () => {
    const trimmedTask = task.trim();

    if (trimmedTask === '') {
      Alert.alert('Empty Task', 'Please enter a task first.');
      return;
    }

    const newTask = {
      id: Date.now().toString(),
      title: trimmedTask,
      completed: false,
    };

    setTasks(previousTasks => [...previousTasks, newTask]);
    setTask('');
  };

  // Complete or uncomplete a task
  const toggleTask = (id) => {
    setTasks(previousTasks =>
      previousTasks.map(item =>
        item.id === id
          ? { ...item, completed: !item.completed }
          : item
      )
    );
  };

  // Delete task with confirmation
  const deleteTask = (id) => {
    Alert.alert(
      'Delete Task',
      'Are you sure you want to delete this task?',
      [
        {
          text: 'Cancel',
          style: 'cancel',
        },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: () => {
            setTasks(previousTasks =>
              previousTasks.filter(item => item.id !== id)
            );
          },
        },
      ]
    );
  };

  // Task counts
  const totalTasks = tasks.length;

  const completedTasks = tasks.filter(
    item => item.completed
  ).length;

  const pendingTasks = totalTasks - completedTasks;

  const progress = totalTasks === 0
    ? 0
    : Math.round((completedTasks / totalTasks) * 100);

  // Filter tasks
  const filteredTasks = tasks.filter(item => {
    if (filter === 'Pending') {
      return !item.completed;
    }

    if (filter === 'Completed') {
      return item.completed;
    }

    return true;
  });

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <StatusBar
        backgroundColor="#102A43"
        barStyle="light-content"
      />

      <ScrollView
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={styles.scrollContent}
      >

        {/* Header */}
        <View style={styles.header}>
          <View>
            <Text style={styles.headerSmall}>
              YOUR PRODUCTIVITY SPACE
            </Text>

            <Text style={styles.headerTitle}>
              TaskTracker
            </Text>

            <Text style={styles.headerSubtitle}>
              Organize your day, one task at a time.
            </Text>
          </View>

          <View style={styles.headerIcon}>
            <Text style={styles.headerEmoji}>✓</Text>
          </View>
        </View>

        {/* Progress Dashboard */}
        <View style={styles.dashboard}>
          <View style={styles.dashboardTop}>
            <View>
              <Text style={styles.dashboardLabel}>
                YOUR PROGRESS
              </Text>

              <Text style={styles.progressTitle}>
                Keep it going!
              </Text>
            </View>

            <Text style={styles.progressPercent}>
              {progress}%
            </Text>
          </View>

          <View style={styles.progressBackground}>
            <View
              style={[
                styles.progressFill,
                { width: `${progress}%` },
              ]}
            />
          </View>

          <Text style={styles.progressDescription}>
            {completedTasks} of {totalTasks} tasks completed
          </Text>

          <View style={styles.statsRow}>
            <View style={styles.statCard}>
              <Text style={styles.statIcon}>📋</Text>
              <Text style={styles.statNumber}>
                {totalTasks}
              </Text>
              <Text style={styles.statLabel}>Total</Text>
            </View>

            <View style={styles.statCard}>
              <Text style={styles.statIcon}>⏳</Text>
              <Text style={styles.statNumber}>
                {pendingTasks}
              </Text>
              <Text style={styles.statLabel}>Pending</Text>
            </View>

            <View style={styles.statCard}>
              <Text style={styles.statIcon}>✓</Text>
              <Text style={styles.statNumber}>
                {completedTasks}
              </Text>
              <Text style={styles.statLabel}>Completed</Text>
            </View>
          </View>
        </View>

        {/* Add Task */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>
            Add New Task
          </Text>

          <Text style={styles.sectionSubtitle}>
            What would you like to accomplish today?
          </Text>

          <View style={styles.inputContainer}>
            <TextInput
              style={styles.input}
              placeholder="Enter your task here..."
              placeholderTextColor="#94A3B8"
              value={task}
              onChangeText={setTask}
              onSubmitEditing={addTask}
              returnKeyType="done"
            />

            <TouchableOpacity
              style={styles.addButton}
              onPress={addTask}
              activeOpacity={0.8}
            >
              <Text style={styles.addButtonText}>
                + Add
              </Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Task List Heading */}
        <View style={styles.taskHeading}>
          <View>
            <Text style={styles.sectionTitle}>
              My Tasks
            </Text>

            <Text style={styles.sectionSubtitle}>
              Manage your daily activities
            </Text>
          </View>

          <View style={styles.taskCountBadge}>
            <Text style={styles.taskCountText}>
              {filteredTasks.length}
            </Text>
          </View>
        </View>

        {/* Filters */}
        <View style={styles.filterContainer}>
          {['All', 'Pending', 'Completed'].map(item => (
            <TouchableOpacity
              key={item}
              style={[
                styles.filterButton,
                filter === item && styles.activeFilter,
              ]}
              onPress={() => setFilter(item)}
              activeOpacity={0.8}
            >
              <Text
                style={[
                  styles.filterText,
                  filter === item && styles.activeFilterText,
                ]}
              >
                {item}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* Task Cards */}
        <View style={styles.taskList}>
          {filteredTasks.length === 0 ? (
            <View style={styles.emptyContainer}>
              <Text style={styles.emptyIcon}>
                {tasks.length === 0 ? '📝' : '🎯'}
              </Text>

              <Text style={styles.emptyTitle}>
                {tasks.length === 0
                  ? 'No tasks yet!'
                  : 'Nothing here yet!'}
              </Text>

              <Text style={styles.emptySubtitle}>
                {tasks.length === 0
                  ? 'Add your first task and get started.'
                  : 'Try another filter to see your tasks.'}
              </Text>
            </View>
          ) : (
            filteredTasks.map(item => (
              <View
                key={item.id}
                style={styles.taskCard}
              >
                <TouchableOpacity
                  style={styles.taskMain}
                  onPress={() => toggleTask(item.id)}
                  activeOpacity={0.7}
                >
                  <View
                    style={[
                      styles.checkbox,
                      item.completed && styles.checkedBox,
                    ]}
                  >
                    {item.completed && (
                      <Text style={styles.checkMark}>✓</Text>
                    )}
                  </View>

                  <Text
                    style={[
                      styles.taskTitle,
                      item.completed && styles.completedText,
                    ]}
                  >
                    {item.title}
                  </Text>
                </TouchableOpacity>

                <TouchableOpacity
                  style={styles.deleteButton}
                  onPress={() => deleteTask(item.id)}
                  activeOpacity={0.7}
                >
                  <Text style={styles.deleteText}>✕</Text>
                </TouchableOpacity>
              </View>
            ))
          )}
        </View>

        {/* Footer */}
        <Text style={styles.footer}>
          Stay focused. Keep achieving. ✨
        </Text>

      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F3F6FA',
  },

  scrollContent: {
    paddingBottom: 35,
  },

  header: {
    backgroundColor: '#102A43',
    paddingTop: 45,
    paddingBottom: 35,
    paddingHorizontal: 22,
    borderBottomLeftRadius: 28,
    borderBottomRightRadius: 28,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },

  headerSmall: {
    color: '#9FB3C8',
    fontSize: 10,
    letterSpacing: 2,
    fontWeight: '700',
  },

  headerTitle: {
    color: '#FFFFFF',
    fontSize: 30,
    fontWeight: 'bold',
    marginTop: 8,
  },

  headerSubtitle: {
    color: '#CBD5E1',
    fontSize: 12,
    marginTop: 6,
  },

  headerIcon: {
    width: 48,
    height: 48,
    borderRadius: 16,
    backgroundColor: '#14B8A6',
    justifyContent: 'center',
    alignItems: 'center',
  },

  headerEmoji: {
    color: '#FFFFFF',
    fontSize: 28,
    fontWeight: 'bold',
  },

  dashboard: {
    backgroundColor: '#FFFFFF',
    marginHorizontal: 18,
    marginTop: -15,
    padding: 18,
    borderRadius: 20,
    elevation: 4,
    shadowColor: '#000000',
    shadowOpacity: 0.07,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 3 },
  },

  dashboardTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },

  dashboardLabel: {
    fontSize: 10,
    color: '#64748B',
    fontWeight: 'bold',
    letterSpacing: 1.5,
  },

  progressTitle: {
    fontSize: 19,
    color: '#102A43',
    fontWeight: 'bold',
    marginTop: 5,
  },

  progressPercent: {
    fontSize: 24,
    color: '#0D9488',
    fontWeight: 'bold',
  },

  progressBackground: {
    height: 9,
    backgroundColor: '#E2E8F0',
    borderRadius: 10,
    marginTop: 18,
    overflow: 'hidden',
  },

  progressFill: {
    height: 9,
    backgroundColor: '#14B8A6',
    borderRadius: 10,
  },

  progressDescription: {
    fontSize: 11,
    color: '#64748B',
    marginTop: 9,
  },

  statsRow: {
    flexDirection: 'row',
    marginTop: 20,
    gap: 9,
  },

  statCard: {
    flex: 1,
    backgroundColor: '#F1F7F8',
    paddingVertical: 13,
    borderRadius: 13,
    alignItems: 'center',
  },

  statIcon: {
    fontSize: 17,
  },

  statNumber: {
    color: '#102A43',
    fontSize: 21,
    fontWeight: 'bold',
    marginTop: 5,
  },

  statLabel: {
    color: '#64748B',
    fontSize: 10,
    marginTop: 3,
  },

  section: {
    marginHorizontal: 20,
    marginTop: 28,
  },

  sectionTitle: {
    fontSize: 19,
    fontWeight: 'bold',
    color: '#102A43',
  },

  sectionSubtitle: {
    color: '#8493A5',
    fontSize: 12,
    marginTop: 5,
  },

  inputContainer: {
    flexDirection: 'row',
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    padding: 6,
    marginTop: 15,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },

  input: {
    flex: 1,
    paddingHorizontal: 12,
    fontSize: 13,
    color: '#102A43',
  },

  addButton: {
    backgroundColor: '#0D9488',
    paddingHorizontal: 17,
    paddingVertical: 13,
    borderRadius: 10,
    justifyContent: 'center',
  },

  addButtonText: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: 'bold',
  },

  taskHeading: {
    marginHorizontal: 20,
    marginTop: 30,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },

  taskCountBadge: {
    backgroundColor: '#DDF5F1',
    paddingHorizontal: 13,
    paddingVertical: 7,
    borderRadius: 10,
  },

  taskCountText: {
    color: '#0D9488',
    fontWeight: 'bold',
  },

  filterContainer: {
    flexDirection: 'row',
    marginHorizontal: 20,
    marginTop: 17,
    gap: 9,
  },

  filterButton: {
    flex: 1,
    paddingVertical: 11,
    borderRadius: 10,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },

  activeFilter: {
    backgroundColor: '#0D9488',
    borderColor: '#0D9488',
  },

  filterText: {
    color: '#64748B',
    fontSize: 12,
    fontWeight: '600',
  },

  activeFilterText: {
    color: '#FFFFFF',
  },

  taskList: {
    marginHorizontal: 20,
    marginTop: 15,
  },

  taskCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    padding: 15,
    marginBottom: 11,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    elevation: 2,
    shadowColor: '#000000',
    shadowOpacity: 0.04,
    shadowRadius: 4,
    shadowOffset: { width: 0, height: 2 },
  },

  taskMain: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
  },

  checkbox: {
    width: 23,
    height: 23,
    borderWidth: 2,
    borderColor: '#CBD5E1',
    borderRadius: 7,
    marginRight: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },

  checkedBox: {
    backgroundColor: '#0D9488',
    borderColor: '#0D9488',
  },

  checkMark: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: 'bold',
  },

  taskTitle: {
    flex: 1,
    color: '#243B53',
    fontSize: 14,
    fontWeight: '500',
  },

  completedText: {
    color: '#94A3B8',
    textDecorationLine: 'line-through',
  },

  deleteButton: {
    backgroundColor: '#FFF1F2',
    width: 32,
    height: 32,
    borderRadius: 9,
    justifyContent: 'center',
    alignItems: 'center',
    marginLeft: 10,
  },

  deleteText: {
    color: '#E11D48',
    fontSize: 16,
    fontWeight: 'bold',
  },

  emptyContainer: {
    backgroundColor: '#FFFFFF',
    paddingVertical: 35,
    paddingHorizontal: 15,
    borderRadius: 16,
    alignItems: 'center',
  },

  emptyIcon: {
    fontSize: 38,
  },

  emptyTitle: {
    color: '#102A43',
    fontSize: 17,
    fontWeight: 'bold',
    marginTop: 12,
  },

  emptySubtitle: {
    color: '#94A3B8',
    fontSize: 12,
    textAlign: 'center',
    marginTop: 7,
  },

  footer: {
    textAlign: 'center',
    color: '#94A3B8',
    fontSize: 12,
    marginTop: 25,
  },
});
