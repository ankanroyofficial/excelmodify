import React from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  PermissionsAndroid,
  Alert,
} from 'react-native';
var RNFS = require('react-native-fs');
import XLSX from 'xlsx';
import DocumentPicker from 'react-native-document-picker';

const App = () => {
  // function to handle exporting
  const exportDataToExcel = () => {
    // Created Sample data

    let sample_data_to_export1 = [
      {
        id: 1,
        first_name: '',
        last_name: '',
        email: '',
      },
    ];
    let sample_data_to_export = [
      ['Name', 'Index'],
      ['Bill Clinton', 42],
      ['GeorgeW Bush', 43],
      ['Barack Obama', 44],
      ['Donald Trump', 45],
      ['Joseph Biden', 46],
    ];

    let wb = XLSX.utils.book_new();

    let ws = XLSX.utils.json_to_sheet(sample_data_to_export);
    XLSX.utils.book_append_sheet(wb, ws, 'Users');
    const wbout = XLSX.write(wb, {type: 'binary', bookType: 'xlsx'});

    // console.log(RNFS.DownloadDirectoryPath)
    // Write generated excel to Storage
    RNFS.writeFile(
      RNFS.DownloadDirectoryPath +
        `/excelmodify_${Math.round(+new Date() / 1000)}.xlsx`,
      wbout,
      'ascii',
    )
      .then(r => {
        Alert.alert('Success');
        console.log('Success');
      })
      .catch(e => {
        console.log('Error', e);
      });
  };
  const downloadExcel = async () => {
    try {
      // Check for Permission (check if permission is already given or not)
      let isPermitedExternalStorage = await PermissionsAndroid.check(
        PermissionsAndroid.PERMISSIONS.WRITE_EXTERNAL_STORAGE,
      );

      if (!isPermitedExternalStorage) {
        // Ask for permission
        const granted = await PermissionsAndroid.request(
          PermissionsAndroid.PERMISSIONS.WRITE_EXTERNAL_STORAGE,
          {
            title: 'Storage permission needed',
            buttonNeutral: 'Ask Me Later',
            buttonNegative: 'Cancel',
            buttonPositive: 'OK',
          },
        );

        if (granted === PermissionsAndroid.RESULTS.GRANTED) {
          // Permission Granted (calling our exportDataToExcel function)
          exportDataToExcel();
          console.log('Permission granted');
        } else {
          // Permission denied
          console.log('Permission denied');
        }
      } else {
        // AlreaddoownloadExcely have Permission (calling our exportDataToExcel function)
        exportDataToExcel();
      }
    } catch (e) {
      console.error('downlooadExcel>>', e);
      return;
    }
  };


  // upload from mobile device
  const uploadExcel = async () => {
    try {
      const res = await DocumentPicker.pick({
        allowMultiSelection: false,
        type: [DocumentPicker.types.xls, DocumentPicker.types.xlsx],
      });
      // console.log(res)
      if (res.length > 0) {
        const excelfile = await RNFS.readFile(res[0].uri, 'ascii');
        const workbook = XLSX.read(excelfile, {type: 'binary'});
        /* Get first worksheet */
        const wsname = workbook.SheetNames[0];
        const ws = workbook.Sheets[wsname];
        const data = XLSX.utils.sheet_to_csv(ws, {header: 1});
        console.log('Data>>>' + data); // shows that excel data is read
        let getExcelData = convertToJson(data);
        console.log('>>>', getExcelData);
      }
    } catch (error) {
      console.error('uploadExcel>>', error);
    }
  };

  const convertToJson = csv => {
    var lines = csv.split('\n');
    var result = [];
    var headers = lines[0].split(',');
    for (var i = 1; i < lines.length; i++) {
      var obj = {};
      var currentline = lines[i].split(',');
      for (var j = 0; j < headers.length; j++) {
        obj[headers[j]] = currentline[j];
      }
      result.push(obj);
    }
    // return result; //JavaScript object
    return JSON.stringify(result); //JSON
  };

  return (
    <View
      style={{
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        flex: 1,
      }}>
      <TouchableOpacity
        onPress={downloadExcel}
        style={{
          width: '50%',
          paddingVertical: 10,
          paddingHorizontal: 15,
          backgroundColor: 'blue',
          marginVertical: 20,
        }}>
        <Text style={{textAlign: 'center', color: 'white'}}>
          Export to Excel
        </Text>
      </TouchableOpacity>
      <TouchableOpacity
        onPress={uploadExcel}
        style={{
          width: '50%',
          paddingVertical: 10,
          paddingHorizontal: 15,
          backgroundColor: 'blue',
          marginVertical: 20,
        }}>
        <Text style={{textAlign: 'center', color: 'white'}}>
          Import a Excel
        </Text>
      </TouchableOpacity>
    </View>
  );
};

export default App;


// 1. adb install -r path/to/app-debug.apk
// 2. adb shell dpm set-device-owner com.excelmodify/.MyDeviceAdminReceiver
// 3. 

