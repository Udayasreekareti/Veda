// import { Disclosure, DisclosureButton, DisclosurePanel, Menu, MenuButton, MenuItem, MenuItems } from '@headlessui/react'
// import { Bars3Icon, BellIcon, XMarkIcon } from '@heroicons/react/24/outline'
// // const navigation = [
// //   { name: 'Dashboard', href: '#', current: true },
// //   { name: 'Team', href: '#', current: false },
// //   { name: 'Projects', href: '#', current: false },
// //   { name: 'Calendar', href: '#', current: false },
// // ]

// function classNames(...classes) {
//   return classes.filter(Boolean).join(' ')
// }
// import { Link, useNavigate } from 'react-router-dom';
// import logo from '../../public/vedabux-logo-7.jpg'
// import RootContext from './config/rootcontext';
// import { useContext } from 'react';
// import { contextObject } from './config/contextobject';
// import { ChevronDownIcon } from '@heroicons/react/24/solid';

// export default function NavBar() {
//   const navigate = useNavigate();
//   const { rootContext, setRootContext } = useContext(RootContext);
//   const handleLoginClick = () => {
//     navigate('/login');
//   };
//   const logOut = () => {
//     let resp = contextObject;
//     localStorage.clear();
//     resp.authenticated = false;
//     setRootContext({ ...resp });
//     router.push(`/`);
//   }
//   return (
//     <Disclosure as="nav" className="bg-[#FFF7E8] fixed w-full top-0 shadow z-[999999]">
//       <div className="mx-auto max-w-7xl pr-2">
//         <div className="relative flex h-16 items-center justify-between">
//           <div className="absolute inset-y-0 left-0 flex items-center sm:hidden">
//             {/* Mobile menu button*/}
//             <DisclosureButton className="group relative inline-flex items-center justify-center rounded-md p-2 text-gray-400 hover:bg-gray-700 hover:text-gray-900 focus:ring-2 focus:ring-white focus:outline-hidden focus:ring-inset">
//               <span className="absolute -inset-0.5" />
//               <span className="sr-only">Open main menu</span>
//               <Bars3Icon aria-hidden="true" className="block size-6 group-data-open:hidden" />
//               <XMarkIcon aria-hidden="true" className="hidden size-6 group-data-open:block" />
//             </DisclosureButton>
//           </div>
//           <div className="flex flex-1 items-center justify-center sm:items-center sm:justify-start">
//             <div className="flex shrink-0 items-center">
//               <Link to={"/"} className="flex items-center gap-2">
//                 <img alt={"image"} className="h-16 w-auto" src={logo} />
//               </Link>
//             </div>
//           </div>
//           <div className="absolute inset-y-0 right-0 flex items-center pr-2 sm:static sm:inset-auto sm:ml-6 sm:pr-0">
//             <button
//               type="button"
//               className="relative rounded-full bg-orange-500 p-1 text-white hover:text-white focus:ring-2 focus:ring-white focus:ring-offset-2 focus:ring-offset-gray-800 focus:outline-hidden"
//             >
//               <span className="absolute -inset-1.5" />
//               <span className="sr-only">View notifications</span>
//               <BellIcon aria-hidden="true" className="size-6" />
//             </button>

//             {/* Profile dropdown */}
//             <Menu as="div" className="relative ml-3 border-none">
//               {rootContext.authenticated ? (
//                 <>
//                   <MenuButton className="relative flex rounded-full bg-gray-800 text-sm focus:outline-hidden focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-gray-800">
//                     <span className="absolute -inset-1.5" />
//                     <span className="sr-only">Open user menu</span>
//                     <span className="bg-[#FFF7E8] flex gap-1 text-black px-4 py-2 rounded-md hover:bg-orange-700 transition">
//                       {rootContext.user.name}
//                       <ChevronDownIcon width={25} height={25} color='fill-slate-500' />
//                     </span>

//                   </MenuButton>

//                   <MenuItems
//                     transition
//                     className="absolute right-0 z-10 mt-2 w-48 origin-top-right rounded-md bg-white py-1 shadow-lg ring-1 ring-black/5 transition focus:outline-hidden data-closed:scale-95 data-closed:transform data-closed:opacity-0 data-enter:duration-100 data-enter:ease-out data-leave:duration-75 data-leave:ease-in"
//                   >
//                     <MenuItem>
//                       <a
//                         href="#"
//                         className="block px-4 py-2 text-sm text-gray-700 data-focus:bg-gray-100 data-focus:outline-hidden"
//                       >
//                         Your Profile
//                       </a>
//                     </MenuItem>
//                     <MenuItem>
//                       <a
//                         href="#"
//                         className="block px-4 py-2 text-sm text-gray-700 data-focus:bg-gray-100 data-focus:outline-hidden"
//                       >
//                         Settings
//                       </a>
//                     </MenuItem>
//                     <MenuItem onClick={logOut}>
//                       <a
//                         href="#"
//                         className="block px-4 py-2 text-sm text-gray-700 data-focus:bg-gray-100 data-focus:outline-hidden"
//                       >
//                         Sign out
//                       </a>
//                     </MenuItem>
//                   </MenuItems>
//                 </>
//               ) : (
//                 <MenuButton
//                   onClick={handleLoginClick}
//                   className="bg-orange-500 text-white px-4 py-2 rounded-md hover:bg-orange-700 transition focus:outline-none focus:ring-0"
//                 >
//                   Login
//                 </MenuButton>

//               )}
//             </Menu>
//           </div>
//         </div>
//       </div>
//     </Disclosure>
//   )
// }
// !---------------------------------------------------------------

import { BellIcon, Bars3Icon } from '@heroicons/react/24/outline';
import { Menu, MenuButton, MenuItem, MenuItems } from '@headlessui/react';
import { ChevronDownIcon } from '@heroicons/react/24/solid';
import { Link, useNavigate } from 'react-router-dom';
import { useContext } from 'react';
import RootContext from './config/rootcontext';
import { contextObject } from './config/contextobject';
import logo from '../../public/vedabux-logo-7.jpg';

function classNames(...classes) {
  return classes.filter(Boolean).join(' ');
}

export default function NavBar() {
  const navigate = useNavigate();
  const { rootContext, setRootContext, setSidebarOpen } = useContext(RootContext);

  const handleLoginClick = () => navigate('/login');

  const logOut = () => {
    localStorage.clear();
    const reset = { ...contextObject, authenticated: false };
    setRootContext(reset);
    navigate('/');
  };

  return (
    <nav className="bg-[#FFF7E8] fixed top-0 left-0 w-full z-50 shadow">
      <div className="max-w-full px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16 w-full">
          
          {/* Left section: Hamburger + Logo */}
          <div className="flex items-center gap-4">
            {/* Hamburger (only on mobile) */}
            <div className="sm:hidden">
              <button
                className="inline-flex items-center justify-center rounded-md p-2 text-gray-700 hover:bg-orange-100 focus:outline-none"
                onClick={() => setSidebarOpen(true)}
              >
                <Bars3Icon className="h-6 w-6" aria-hidden="true" />
              </button>
            </div>

            {/* Logo */}
            <Link to="/" className="flex items-center gap-2">
              <img src={logo} alt="Vedabux Logo" className="h-12 w-auto" />
            </Link>
          </div>

          {/* Right section: Bell + Profile/Login */}
          <div className="flex items-center gap-4">
            {/* Bell Icon */}
            <button
              type="button"
              className="relative rounded-full bg-orange-500 p-1 text-white hover:text-white focus:outline-none"
            >
              <span className="sr-only">View notifications</span>
              <BellIcon className="h-6 w-6" aria-hidden="true" />
            </button>

            {/* Profile/Login Menu */}
            <Menu as="div" className="relative">
              {rootContext.authenticated ? (
                <>
                  <MenuButton className="bg-[#FFF7E8] flex items-center gap-1 text-black px-4 py-2 rounded-md hover:bg-orange-100 transition text-sm font-medium">
                    {rootContext.user.name}
                    <ChevronDownIcon className="w-5 h-5 text-gray-500" />
                  </MenuButton>

                  <MenuItems className="absolute right-0 z-10 mt-2 w-48 origin-top-right bg-white rounded-md shadow-lg ring-1 ring-black/10 focus:outline-none">
                    <MenuItem>
                      {({ active }) => (
                        <button
                          className={classNames(
                            active ? 'bg-gray-100' : '',
                            'w-full text-left px-4 py-2 text-sm text-gray-700'
                          )}
                        >
                          Your Profile
                        </button>
                      )}
                    </MenuItem>
                    <MenuItem>
                      {({ active }) => (
                        <button
                          className={classNames(
                            active ? 'bg-gray-100' : '',
                            'w-full text-left px-4 py-2 text-sm text-gray-700'
                          )}
                        >
                          Settings
                        </button>
                      )}
                    </MenuItem>
                    <MenuItem>
                      {({ active }) => (
                        <button
                          onClick={logOut}
                          className={classNames(
                            active ? 'bg-gray-100' : '',
                            'w-full text-left px-4 py-2 text-sm text-gray-700'
                          )}
                        >
                          Sign out
                        </button>
                      )}
                    </MenuItem>
                  </MenuItems>
                </>
              ) : (
                <MenuButton
                  onClick={handleLoginClick}
                  className="bg-orange-500 text-white px-4 py-2 rounded-md hover:bg-orange-600 text-sm font-medium"
                >
                  Login
                </MenuButton>
              )}
            </Menu>
          </div>
        </div>
      </div>
    </nav>
  );
}
