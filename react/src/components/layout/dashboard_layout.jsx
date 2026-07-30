import { Outlet } from 'react-router-dom';
import CommonHeader from './common_header'; // Adjust the import path as needed
import CommonFooter from './common_footer';
import { useDispatch, useSelector } from 'react-redux';
import { setSidebarValue } from '../../feature/slice/appConfigSlice';
import { useEffect } from 'react';
import WebLoader from '../webLoader';
import TopBar from './topBar';

const DashboardLayout = () => {
  const dispatch = useDispatch();
  const isMobile = useSelector((state) => state.appConfig.isMobile);
  const sidebarValue = useSelector((state) => state.appConfig.sidebarValue);

  useEffect(() => {
    const handleSideBarMenu = (event) => {
      if (isMobile && (sidebarValue === 'full') && event.target.closest('.body-wrapper')) {
        dispatch(setSidebarValue('mini-sidebar'));        
      }
    };

    document.addEventListener('click', handleSideBarMenu);
    return () => {
      document.removeEventListener('click', handleSideBarMenu);
    };
  }, [isMobile, sidebarValue, dispatch]);

  return (
    <>
      <WebLoader />
      <CommonHeader />
      <div className="page-wrapper">
      <div className="body-wrapper">
      <TopBar />
      <Outlet /> {/* This renders the child routes */}
      </div>
      </div>
      <CommonFooter />
    </>
  );
};

export default DashboardLayout;