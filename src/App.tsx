import { useEffect, useState } from 'react';
import { Users, Plus, Zap, Star, Minus } from 'lucide-react';
import api from "../api/api"; // Adjust the import path as necessary

const LeaderboardApp = () => {
  const [selectedUser, setSelectedUser] = useState('');
  const [showAddUser, setShowAddUser] = useState(false);
  const [newUserName, setNewUserName] = useState('');
  const [loadingUsers, setLoadingUsers] = useState(false);
  const [loadingPointHistory, setLoadingPointHistory] = useState(false);
  const [actionLoading, setActionLoading] = useState(false);
  
  // Users data
  type User = {
    _id: string;
    name: string;
    points: number;
  };

  type PointHistoryEntry = {
    _id: string;
    userId:{
      _id: string;
      name: string;
    };
    points: number;
    timestamp: string;
  };

  const [users, setUsers] = useState<User[] | null>(null);

  const [pointHistory, setPointHistory] = useState<PointHistoryEntry[] | null>(null);

  const Spinner = ({ size = 6 }: { size?: number }) => (
    <svg
      className={`animate-spin text-purple-500 w-${size} h-${size}`}
      xmlns="http://www.w3.org/2000/svg"
      fill="none"
      viewBox="0 0 24 24"
      aria-hidden="true"
    >
      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v4a4 4 0 00-4 4H4z"></path>
    </svg>
  );

    const fetchUsers = async () => {
        setLoadingUsers(true);
        try {
          const response = await api.get('/rankings');
          console.log('Fetched users:', response.data);
          if (!response.data || !Array.isArray(response.data) || response.status !== 200) {
            throw new Error('Invalid data format or status code');
          }
          setUsers(response.data);
        } catch (error) {
          console.error('Error fetching users:', error);
        }
        finally {
          setLoadingUsers(false);
        }
    };

    const fetchPointHistory = async () => {
      setLoadingPointHistory(true);
      try {
        const response = await api.get('/latest-claim-history');
        if (!response.data || !Array.isArray(response.data) || response.status !== 200) {
          throw new Error('Invalid data format or status code');
        }
        console.log('Fetched point history:', response.data);
        setPointHistory(response.data);
      } catch (error) {
        console.error('Error fetching point history:', error);
      }
      finally {
        setLoadingPointHistory(false);
      }
    };

  useEffect(() => {
    fetchUsers();
    fetchPointHistory();
  },[]);

  const formatPoints = (points: number) => {
    return points.toLocaleString();
  };

  const claimPoints = async () => {
    if (!selectedUser) {
      alert('Please select a user first!');
      return;
    }

    try {
      setActionLoading(true);
      const response = await api.post(`/claim-points`,{ userId: selectedUser });
      if (response.status !== 200 || !response.data) {
        throw new Error('Failed to claim points');
      }
    } catch (error) {
      console.error('Error claiming points:', error);
      return;
    }
    await Promise.all([fetchUsers(), fetchPointHistory()]);
    setActionLoading(false);
    
    setSelectedUser(''); // Reset selected user after claiming points
    // Show success animation
    const button = document.querySelector('.claim-btn');
    if (button) {
      button.classList.add('animate-bounce');
      setTimeout(() => button.classList.remove('animate-bounce'), 900);
    }
  };

  const addNewUser = async () => {
    if (!newUserName.trim()) return;
    
    try {
      setActionLoading(true);
      const response = await api.post('/add-user', { name: newUserName });
      if(response.status !== 201 || !response.data) {
        throw new Error('Failed to add new user');
      }
    } catch (error) {
      console.error('Error adding new user:', error);
      return;
    }

    await Promise.all([fetchUsers(), fetchPointHistory()]);

    setNewUserName('');
    setShowAddUser(false);
    setActionLoading(false);
  };

  const topThree = users?.slice(0, 3);
  const remainingUsers = users?.slice(3);


  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 to-pink-50 p-4">
  {/* User Management */}
  <div className="bg-white rounded-xl shadow-lg p-4 mb-6">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-bold flex items-center text-gray-800">
            <Users className="w-5 h-5 mr-2 text-purple-500" />
            <span className="hidden sm:inline">User Management</span>
            <span className="sm:hidden">Users</span>
          </h3>
          <button
            onClick={() => setShowAddUser(!showAddUser)}
            className="bg-purple-500 text-white p-3 rounded-full hover:bg-purple-600 transition-colors shadow-lg active:scale-95"
            aria-label="Add new user"
          >
            {showAddUser ? <Minus className="w-5 h-5" /> : <Plus className="w-5 h-5" />}
          </button>
        </div>
        
        {showAddUser && (
          <div className="mb-4 p-4 bg-gradient-to-r from-purple-50 to-pink-50 rounded-xl border border-purple-100">
            <div className="space-y-3 sm:space-y-0 sm:flex sm:space-x-3">
              <input
                type="text"
                value={newUserName}
                onChange={(e) => setNewUserName(e.target.value)}
                placeholder="Enter new user name"
                className="w-full sm:flex-1 p-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-purple-500 focus:border-transparent text-base"
              />
              <button
                onClick={addNewUser}
                disabled={actionLoading || !newUserName.trim()}
                className="w-full sm:w-auto bg-gradient-to-r from-green-500 to-green-600 text-white px-6 py-3 rounded-xl hover:from-green-600 hover:to-green-700 transition-all shadow-lg font-semibold active:scale-95 disabled:opacity-60 disabled:cursor-not-allowed"
              >
                {actionLoading ? (
                  <div className="flex items-center space-x-2">
                    <Spinner size={4} />
                    <span>Adding...</span>
                  </div>
                ) : (
                  'Add User'
                )}
              </button>
            </div>
          </div>
        )}

        <div className="space-y-4 sm:space-y-0 sm:flex sm:space-x-3">
          {(!users && loadingUsers) ? (
            <div className="w-full sm:flex-1 flex items-center justify-center p-4">
              <Spinner size={6} />
            </div>
          ) : (
            <select
              value={selectedUser}
              onChange={(e) => setSelectedUser(e.target.value)}
              className="w-full sm:flex-1 p-4 border border-gray-300 rounded-xl focus:ring-2 focus:ring-purple-500 focus:border-transparent text-base bg-white shadow-sm"
            >
              <option value="">👤 Select a user...</option>
              {users?.map(user => (
                <option key={user._id} value={user._id}>
                  {"👤"} {user.name}
                </option>
              ))}
            </select>
          )}
          <button
            onClick={claimPoints}
            disabled={actionLoading}
            className="claim-btn w-full sm:w-auto bg-gradient-to-r from-pink-500 to-purple-600 text-white px-6 py-4 rounded-xl font-bold hover:from-pink-600 hover:to-purple-700 transition-all shadow-lg flex items-center justify-center space-x-2 active:scale-95 disabled:opacity-60 disabled:cursor-not-allowed"
          >
            {actionLoading ? (
              <div className="flex items-center space-x-2">
                <Spinner size={4} />
                <span>Processing...</span>
              </div>
            ) : (
              <>
                <Zap className="w-5 h-5" />
                <span>Claim Points</span>
              </>
            )}
          </button>
        </div>

        {/* Mobile-friendly info text */}
        <div className="mt-4 text-center">
          <p className="text-sm text-gray-500">
            Select a user and tap "Claim Points" to add random points
          </p>
        </div>
      </div>

      {/* Top 3 Podium */}
      <div className="bg-gradient-to-br from-purple-600 via-pink-500 to-purple-700 p-8 rounded-3xl text-white relative overflow-hidden mb-6 shadow-2xl">
        {/* Animated Background Elements */}
        <div className="absolute inset-0 opacity-20">
          <div className="absolute top-4 left-6 w-12 h-12 bg-yellow-300 rounded-full animate-pulse"></div>
          <div className="absolute top-12 right-8 w-8 h-8 bg-pink-300 rounded-full animate-bounce"></div>
          <div className="absolute bottom-6 left-12 w-6 h-6 bg-purple-300 rounded-full animate-ping"></div>
          <div className="absolute top-20 left-20 w-4 h-4 bg-yellow-400 transform rotate-45 animate-spin"></div>
          <div className="absolute bottom-12 right-16 w-10 h-10 bg-pink-400 transform rotate-45 animate-pulse"></div>
        </div>

        {/* Glowing Crown */}
        <div className="text-center mb-8">
          <div className="inline-block relative">
            <div className="absolute inset-0 bg-yellow-300 rounded-full blur-lg opacity-50 animate-pulse"></div>
            <div className="relative bg-gradient-to-br from-yellow-300 to-yellow-500 p-4 rounded-full shadow-2xl">
              <div className="text-4xl animate-bounce">👑</div>
            </div>
          </div>
          <div className="mt-2 text-lg font-bold bg-gradient-to-r from-yellow-200 to-yellow-400 bg-clip-text text-transparent">
            Live Champions
          </div>
        </div>

        {/* Top 3 Users with Enhanced Design */}
        {topThree && topThree.length > 0 && (
          <div className="flex justify-center items-end space-x-4">
            {topThree.map((user, index) => (
              <div key={user._id} className={`text-center transform transition-all duration-300 hover:scale-110 ${
                index === 0 ? 'order-2 -translate-y-4' : 
                index === 1 ? 'order-1 translate-y-2' : 
                'order-3 translate-y-2'
              }`}>
                {/* Podium Base */}
                <div className={`w-20 h-16 mb-4 rounded-t-2xl relative ${
                  index === 0 ? 'bg-gradient-to-t from-yellow-400 to-yellow-300 h-20' :
                  index === 1 ? 'bg-gradient-to-t from-gray-400 to-gray-300 h-16' :
                  'bg-gradient-to-t from-orange-400 to-orange-300 h-12'
                } shadow-lg`}>
                  <div className="absolute -top-1 left-1/2 transform -translate-x-1/2 text-white font-bold text-lg">
                    {index+1}
                  </div>
                </div>

                {/* User Avatar with Glow Effect */}
                <div className="relative mb-3">
                  <div className={`absolute inset-0 rounded-full blur-md ${
                    index === 0 ? 'bg-yellow-300' : 
                    index === 1 ? 'bg-gray-300' : 
                    'bg-orange-300'
                  } opacity-50 animate-pulse`}></div>
                  <div className={`relative w-20 h-20 rounded-full flex items-center justify-center text-3xl border-4 shadow-2xl ${
                    index === 0 ? 'border-yellow-300 bg-gradient-to-br from-yellow-100 to-yellow-200' : 
                    index === 1 ? 'border-gray-300 bg-gradient-to-br from-gray-100 to-gray-200' : 
                    'border-orange-300 bg-gradient-to-br from-orange-100 to-orange-200'
                  }`}>
                    {"👤"}
                  </div>
                  
                  {/* Crown for 1st place */}
                  {index === 0 && (
                    <div className="absolute -top-4 left-1/2 transform -translate-x-1/2 text-2xl animate-bounce">
                      👑
                    </div>
                  )}
                  
                  {/* Medal for 2nd and 3rd */}
                  {index === 1 && (
                    <div className="absolute -top-2 -right-2 text-2xl">🥈</div>
                  )}
                  {index === 2 && (
                    <div className="absolute -top-2 -right-2 text-2xl">🥉</div>
                  )}
                </div>

                {/* User Name with Gradient */}
                <div className={`text-sm font-bold mb-2 px-2 py-1 rounded-lg backdrop-blur-sm ${
                  index === 0 ? 'bg-yellow-200/20 text-yellow-100' :
                  index === 1 ? 'bg-gray-200/20 text-gray-100' :
                  'bg-orange-200/20 text-orange-100'
                } truncate max-w-24`} title={user.name}>
                  {user.name.length > 8 ? user.name.substring(0, 8) + '...' : user.name}
                </div>

                {/* Points with Fire Animation */}
                <div className="flex items-center justify-center space-x-1">
                  <div className="relative">
                    <span className="text-2xl animate-pulse">🔥</span>
                    <div className="absolute inset-0 bg-orange-400 rounded-full blur-sm opacity-30 animate-ping"></div>
                  </div>
                  <span className={`font-bold text-lg ${
                    index === 0 ? 'text-yellow-200' :
                    index === 1 ? 'text-gray-200' :
                    'text-orange-200'
                  }`}>
                    {formatPoints(user.points)}
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Sparkle Effects */}
        <div className="absolute top-6 left-1/4 text-yellow-300 text-xl animate-ping">✨</div>
        <div className="absolute top-1/3 right-6 text-purple-300 text-sm animate-pulse">⭐</div>
      </div>

      {/* Remaining Rankings */}
      <div className="bg-white rounded-2xl shadow-lg overflow-hidden mb-4">
        {remainingUsers && remainingUsers.filter(user => user.points !== 0).map((user,index) => (
          <div key={user._id} className="flex items-center justify-between p-4 border-b border-gray-100 hover:bg-gray-50">
            <div className="flex items-center space-x-3">
              <div className="w-8 h-8 bg-purple-500 rounded-full flex items-center justify-center text-white font-bold text-sm">
                {index + 4}
              </div>
              <div className="w-10 h-10 rounded-full bg-gray-200 flex items-center justify-center text-lg">
                {'👤'}
              </div>
              <div className="flex-1">
                <div className="font-semibold text-gray-800 truncate">{user.name}</div>
                <div className="text-xs text-gray-500">ID: { user._id }</div>
              </div>
            </div>
            <div className="flex items-center space-x-2">
              <span className="text-orange-500">🔥</span>
              <span className="font-bold text-lg">{formatPoints(user.points)}</span>
            </div>
          </div>
        ))}
        
        {/* Show users with 0 points */}
        {users && users.filter(user => user.points === 0).map((user) => (
          <div key={user._id} className="flex items-center justify-between p-4 border-b border-gray-100 hover:bg-gray-50 opacity-60">
            <div className="flex items-center space-x-3">
              <div className="w-8 h-8 bg-gray-400 rounded-full flex items-center justify-center text-white font-bold text-sm">
                999+
              </div>
              <div className="w-10 h-10 rounded-full bg-gray-200 flex items-center justify-center text-lg">
                {"👤"}
              </div>
              <div className="flex-1">
                <div className="font-semibold text-gray-600 truncate">{user.name}</div>
                <div className="text-xs text-gray-400">Inactive</div>
              </div>
            </div>
            <div className="flex items-center space-x-2">
              <span className="text-gray-300">🔥</span>
              <span className="font-bold text-lg text-gray-400">0</span>
            </div>
          </div>
        ))}
      </div>

      {/* Point History */}
      {loadingPointHistory ? (
        <div className="bg-white rounded-2xl shadow-lg p-4 flex items-center justify-center mb-4">
          <Spinner size={6} />
        </div>
      ) : (pointHistory && pointHistory.length > 0) ? (
        <div className="bg-white rounded-2xl shadow-lg p-4">
          <h3 className="font-bold text-lg mb-4 flex items-center">
            <Star className="w-5 h-5 mr-2 text-purple-500" />
            Recent Point Claims
          </h3>
          <div className="space-y-2 max-h-48 overflow-y-auto">
            {pointHistory.map((entry) => (
              <div key={entry._id} className="flex justify-between items-center p-3 bg-purple-50 rounded-lg">
                <div>
                  <div className="font-semibold">{entry.userId.name}</div>
                  <div className="text-xs text-gray-500">
                    {new Date(entry.timestamp).toLocaleTimeString()}
                  </div>
                </div>
                <div className="text-right">
                  <div className="font-bold text-purple-600 flex items-center">
                    +{formatPoints(entry.points)} <span className="text-orange-500 ml-1">🔥</span>
                  </div>
                  <div className="text-xs text-gray-500">Live Points</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      ) : null}
    </div>
  );
};

export default LeaderboardApp;