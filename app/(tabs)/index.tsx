import AsyncStorage from '@react-native-async-storage/async-storage';
import React, { useEffect, useState } from 'react';
import { Keyboard, SafeAreaView, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';

export default function App() {
  const [task, setTask] = useState('');
  const [savedTask, setSavedTask] = useState(null);
  const [history, setHistory] = useState([]); // <--- NEW: State for history

  useEffect(() => {
    loadData();
  }, []);

  const saveTask = async () => {
    try {
      await AsyncStorage.setItem('myDailyTask', task);
      setSavedTask(task);
      setTask('');
      Keyboard.dismiss();
    } catch (e) {
      console.error(e);
    }
  };

  // UPDATED: Now loads both the current task AND the history
  const loadData = async () => {
    try {
      const taskValue = await AsyncStorage.getItem('myDailyTask');
      const historyValue = await AsyncStorage.getItem('myHistory'); // Load history

      if (taskValue !== null) setSavedTask(taskValue);
      if (historyValue !== null) setHistory(JSON.parse(historyValue)); // Convert String -> List
    } catch (e) {
      console.error(e);
    }
  };

  // UPDATED: Move task to history, then clear current task
  const completeTask = async () => {
    try {
      // 1. Create new history list (Current task + Old history)
      const newHistory = [savedTask, ...history];
      
      // 2. Save to phone
      await AsyncStorage.setItem('myHistory', JSON.stringify(newHistory)); // Convert List -> String
      await AsyncStorage.removeItem('myDailyTask');

      // 3. Update State
      setHistory(newHistory);
      setSavedTask(null);
    } catch (e) {
      console.error(e);
    }
  };

  // NEW: Ability to clear history
  const clearHistory = async () => {
    try {
      await AsyncStorage.removeItem('myHistory');
      setHistory([]);
    } catch (e) {
      console.error(e);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.content}>
        <Text style={styles.header}>Daily Focus</Text>
        
        {savedTask ? (
          <View style={styles.card}>
            <Text style={styles.taskText}>{savedTask}</Text>
            <TouchableOpacity style={styles.buttonComplete} onPress={completeTask}>
              <Text style={styles.buttonText}>Mark Complete</Text>
            </TouchableOpacity>
          </View>
        ) : (
          <View style={styles.inputContainer}>
            <TextInput
              style={styles.input}
              placeholder="What is your main focus today?"
              value={task}
              onChangeText={setTask}
            />
            <TouchableOpacity style={styles.buttonSave} onPress={saveTask}>
              <Text style={styles.buttonText}>Set Focus</Text>
            </TouchableOpacity>
          </View>
        )}

        {/* NEW: History Section */}
        {history.length > 0 && (
          <View style={styles.historyContainer}>
            <View style={styles.historyHeaderRow}>
              <Text style={styles.historyTitle}>Past Victories</Text>
              <TouchableOpacity onPress={clearHistory}>
                <Text style={styles.clearText}>Clear</Text>
              </TouchableOpacity>
            </View>
            
            {history.map((item, index) => (
              <View key={index} style={styles.historyItem}>
                <Text style={styles.historyText}>✅ {item}</Text>
              </View>
            ))}
          </View>
        )}

      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  content: {
    padding: 20,
    marginTop: 50,
  },
  header: {
    fontSize: 28,
    fontWeight: 'bold',
    marginBottom: 30,
    color: '#333',
  },
  card: {
    backgroundColor: '#fff',
    padding: 30,
    borderRadius: 15,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOpacity: 0.1,
    shadowRadius: 10,
    elevation: 5,
    marginBottom: 30,
  },
  taskText: {
    fontSize: 24,
    marginBottom: 20,
    textAlign: 'center',
  },
  input: {
    backgroundColor: '#fff',
    padding: 15,
    borderRadius: 10,
    marginBottom: 15,
    fontSize: 16,
    borderWidth: 1,
    borderColor: '#ddd',
  },
  buttonSave: {
    backgroundColor: '#AF52DE', // Kept your purple/custom color!
    padding: 15,
    borderRadius: 10,
    alignItems: 'center',
  },
  buttonComplete: {
    backgroundColor: '#34C759',
    padding: 15,
    borderRadius: 10,
    width: '100%',
    alignItems: 'center',
  },
  buttonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  // NEW STYLES BELOW
  historyContainer: {
    marginTop: 20,
  },
  historyHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  historyTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#555',
  },
  clearText: {
    color: 'red',
    fontSize: 14,
  },
  historyItem: {
    backgroundColor: '#fff',
    padding: 15,
    borderRadius: 10,
    marginBottom: 10,
    borderLeftWidth: 5,
    borderLeftColor: '#34C759', // Green accent line
  },
  historyText: {
    fontSize: 16,
    color: '#333',
  },
});