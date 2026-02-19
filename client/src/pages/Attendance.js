import React, { useState, useEffect } from 'react';
import { api } from '../utils/api';
import { Calendar, CheckCircle, XCircle, Clock, BarChart3 } from 'lucide-react';
import toast from 'react-hot-toast';
import { LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';

const Attendance = () => {
  const [students, setStudents] = useState([]);
  const [selectedClass, setSelectedClass] = useState('');
  const [selectedSection, setSelectedSection] = useState('');
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);
  const [attendanceData, setAttendanceData] = useState({});
  const [report, setReport] = useState(null);
  const [showReport, setShowReport] = useState(false);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetchStudents();
  }, [selectedClass, selectedSection]);

  const fetchStudents = async () => {
    if (!selectedClass || !selectedSection) return;
    try {
      const data = await api.get(`/students?class=${selectedClass}&section=${selectedSection}`);
      setStudents(data.students || []);
      fetchAttendanceForDate();
    } catch (error) {
      toast.error('Failed to load students');
    }
  };

  const fetchAttendanceForDate = async () => {
    if (!selectedClass || !selectedSection || !selectedDate) return;
    try {
      const data = await api.get(`/attendance/report?class=${selectedClass}&section=${selectedSection}&startDate=${selectedDate}&endDate=${selectedDate}`);
      const attendanceMap = {};
      if (data.report && data.report.length > 0) {
        data.report.forEach(item => {
          attendanceMap[item.studentId] = item.presentDays > 0 ? 'present' : 'absent';
        });
      }
      setAttendanceData(attendanceMap);
    } catch (error) {
      console.error('Failed to fetch attendance');
    }
  };

  useEffect(() => {
    fetchAttendanceForDate();
  }, [selectedDate, selectedClass, selectedSection]);

  const handleStatusChange = (studentId, status) => {
    setAttendanceData({ ...attendanceData, [studentId]: status });
  };

  const handleMarkAttendance = async () => {
    setLoading(true);
    try {
      const attendances = students.map(student => ({
        studentId: student._id,
        status: attendanceData[student._id] || 'absent'
      }));

      await api.post('/attendance/mark-bulk', {
        attendances,
        class: selectedClass,
        section: selectedSection,
        date: selectedDate
      });

      toast.success('Attendance marked successfully');
      fetchAttendanceForDate();
    } catch (error) {
      toast.error('Failed to mark attendance');
    } finally {
      setLoading(false);
    }
  };

  const fetchReport = async () => {
    if (!selectedClass || !selectedSection) {
      toast.error('Please select class and section');
      return;
    }
    try {
      const currentDate = new Date();
      const month = `${currentDate.getFullYear()}-${String(currentDate.getMonth() + 1).padStart(2, '0')}`;
      const data = await api.get(`/attendance/report?class=${selectedClass}&section=${selectedSection}&month=${month}`);
      setReport(data);
      setShowReport(true);
    } catch (error) {
      toast.error('Failed to generate report');
    }
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case 'present':
        return <CheckCircle className="w-5 h-5 text-green-500" />;
      case 'absent':
        return <XCircle className="w-5 h-5 text-red-500" />;
      case 'late':
        return <Clock className="w-5 h-5 text-yellow-500" />;
      default:
        return null;
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Attendance</h1>
          <p className="text-gray-600 mt-1">Mark and track student attendance</p>
        </div>
        <button
          onClick={fetchReport}
          className="flex items-center space-x-2 bg-purple-600 text-white px-4 py-2 rounded-lg hover:bg-purple-700 transition"
        >
          <BarChart3 className="w-5 h-5" />
          <span>View Report</span>
        </button>
      </div>

      <div className="bg-white rounded-xl shadow-lg p-6">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Class</label>
            <input
              type="text"
              value={selectedClass}
              onChange={(e) => setSelectedClass(e.target.value)}
              placeholder="e.g., 10"
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Section</label>
            <input
              type="text"
              value={selectedSection}
              onChange={(e) => setSelectedSection(e.target.value)}
              placeholder="e.g., A"
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Date</label>
            <input
              type="date"
              value={selectedDate}
              onChange={(e) => setSelectedDate(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
            />
          </div>
          <div className="flex items-end">
            <button
              onClick={handleMarkAttendance}
              disabled={loading || !selectedClass || !selectedSection}
              className="w-full bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading ? 'Saving...' : 'Save Attendance'}
            </button>
          </div>
        </div>

        {students.length > 0 ? (
          <div className="space-y-2">
            {students.map((student) => (
              <div
                key={student._id}
                className="flex items-center justify-between p-4 border border-gray-200 rounded-lg hover:bg-gray-50"
              >
                <div className="flex items-center space-x-4">
                  <div>
                    <p className="font-medium text-gray-900">{student.name}</p>
                    <p className="text-sm text-gray-500">Roll: {student.rollNumber}</p>
                  </div>
                </div>
                <div className="flex items-center space-x-4">
                  <button
                    onClick={() => handleStatusChange(student._id, 'present')}
                    className={`px-4 py-2 rounded-lg transition ${
                      attendanceData[student._id] === 'present'
                        ? 'bg-green-500 text-white'
                        : 'bg-gray-100 text-gray-700 hover:bg-green-100'
                    }`}
                  >
                    Present
                  </button>
                  <button
                    onClick={() => handleStatusChange(student._id, 'late')}
                    className={`px-4 py-2 rounded-lg transition ${
                      attendanceData[student._id] === 'late'
                        ? 'bg-yellow-500 text-white'
                        : 'bg-gray-100 text-gray-700 hover:bg-yellow-100'
                    }`}
                  >
                    Late
                  </button>
                  <button
                    onClick={() => handleStatusChange(student._id, 'absent')}
                    className={`px-4 py-2 rounded-lg transition ${
                      attendanceData[student._id] === 'absent'
                        ? 'bg-red-500 text-white'
                        : 'bg-gray-100 text-gray-700 hover:bg-red-100'
                    }`}
                  >
                    Absent
                  </button>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-12 text-gray-500">
            {selectedClass && selectedSection ? 'No students found' : 'Please select class and section'}
          </div>
        )}
      </div>

      {showReport && report && (
        <div className="bg-white rounded-xl shadow-lg p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-xl font-bold text-gray-900">Attendance Report</h2>
            <button
              onClick={() => setShowReport(false)}
              className="text-gray-500 hover:text-gray-700"
            >
              Close
            </button>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-gray-200">
                  <th className="text-left py-3 px-4 font-semibold text-gray-700">Student</th>
                  <th className="text-left py-3 px-4 font-semibold text-gray-700">Roll No</th>
                  <th className="text-left py-3 px-4 font-semibold text-gray-700">Present</th>
                  <th className="text-left py-3 px-4 font-semibold text-gray-700">Absent</th>
                  <th className="text-left py-3 px-4 font-semibold text-gray-700">Late</th>
                  <th className="text-left py-3 px-4 font-semibold text-gray-700">Attendance %</th>
                </tr>
              </thead>
              <tbody>
                {report.report.map((item) => (
                  <tr key={item.studentId} className="border-b border-gray-100">
                    <td className="py-3 px-4">{item.studentName}</td>
                    <td className="py-3 px-4">{item.rollNumber}</td>
                    <td className="py-3 px-4">{item.presentDays}</td>
                    <td className="py-3 px-4">{item.absentDays}</td>
                    <td className="py-3 px-4">{item.lateDays}</td>
                    <td className="py-3 px-4 font-semibold">{item.attendancePercentage}%</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {report.summary && (
            <div className="mt-4 p-4 bg-blue-50 rounded-lg">
              <p className="text-sm text-gray-700">
                Average Attendance: <span className="font-bold">{report.summary.averageAttendance.toFixed(2)}%</span>
              </p>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default Attendance;
