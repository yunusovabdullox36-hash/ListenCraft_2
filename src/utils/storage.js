import AsyncStorage from '@react-native-async-storage/async-storage';

const STORAGE_KEY = 'LISTEN_CRAFT_TESTS';

export const getTests = async () => {
  try {
    const jsonValue = await AsyncStorage.getItem(STORAGE_KEY);
    return jsonValue != null ? JSON.parse(jsonValue) : [];
  } catch (e) {
    console.error('Error fetching tests', e);
    return [];
  }
};

export const getTestById = async (id) => {
  try {
    const tests = await getTests();
    return tests.find((test) => test.id.toString() === id.toString()) || null;
  } catch (e) {
    console.error('Error fetching test by id', e);
    return null;
  }
};

export const saveTest = async (test) => {
  try {
    const tests = await getTests();
    const index = tests.findIndex((t) => t.id.toString() === test.id.toString());
    
    let newTests;
    if (index !== -1) {
      newTests = [...tests];
      newTests[index] = test;
    } else {
      newTests = [...tests, test];
    }
    
    await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(newTests));
    return true;
  } catch (e) {
    console.error('Error saving test', e);
    return false;
  }
};

export const deleteTest = async (id) => {
  try {
    const tests = await getTests();
    const newTests = tests.filter((t) => t.id.toString() !== id.toString());
    await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(newTests));
    return true;
  } catch (e) {
    console.error('Error deleting test', e);
    return false;
  }
};
