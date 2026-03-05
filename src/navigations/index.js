import { NavigationContainer } from '@react-navigation/native';
import { useContext } from 'react';
import { AppContext } from '../app/AppProvider';

import AuthNav from './Auth.Nav';
import MainNav from './MainNav';

const Navigation = () => {
  const { isLoggedIn } = useContext(AppContext);

  return <NavigationContainer>{isLoggedIn ? <MainNav /> : <AuthNav />}</NavigationContainer>;
};

export default Navigation;
