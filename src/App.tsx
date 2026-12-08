import {
  createBrowserRouter,
  RouterProvider,
  Navigate,
} from "react-router-dom";

import BackgroundPage from "./pages/BackgroundPage";
import HomePage from "./pages/HomePage";
import NewReleasesPage from "./pages/NewReleasesPage";
import SearchPage from "./pages/SearchPage";
import UsedAlbumsPage from "./pages/UsedAlbumsPage";
import CollectionPage from "./pages/CollectionPage";
import MyPage from "./pages/MyPage";
import LoginPage from "./pages/LoginPage";
import ErrorPage from "./pages/ErrorPage";
import PrivacyPolicyPage from "./pages/PrivacyPolicyPage";
import AccountDeletionPage from "./pages/AccountDeletionPage";
import DetailPage from "./pages/DetailPage";
import AddCollectionsPage from "./pages/AddCollectionsPage";
import RecommandPage from "./pages/RecommandPage";
import FirstAlbumPage from "./pages/FirstAlbumPage";
import Login from "./components/common/Login";
import ProtectedRoute from "./components/common/ProtectedRoute";
import MyReviewPage from "./pages/MyReviewPage";
import PortfolioPage from "./pages/PortfolioPage";
import CollectionDetailPage from "./pages/CollectionDetailPage";
import EditReviewPage from "./pages/EditReviewPage";
import WriteReviewPage from "./pages/WriteReviewPage";
import AiChatPage from "./pages/AiChatPage";
import AiChatsPage from "./pages/AiChatsPage";
import NotificationsPage from "./pages/NotificationsPage";
import NotificationSettingsPage from "./pages/NotificationSettingsPage";
import ConcertTimelinePage from "./pages/concert/ConcertTimelinePage";
import ConcertFormPage from "./pages/concert/ConcertFormPage";
import ConcertDetailPage from "./pages/concert/ConcertDetailPage";
import ConcertReviewPage from "./pages/concert/ConcertReviewPage";
import ConcertSetlistPage from "./pages/concert/ConcertSetlistPage";

const router = createBrowserRouter([
  {
    // 화면을 그리다 오류가 나면 안내 화면을 보여 준다.
    errorElement: <ErrorPage />,
    children: [
      {
        // 로그인했으면 홈, 아니면 ProtectedRoute가 로그인 화면으로 보낸다.
        path: "/",
        element: <Navigate to="/home" replace />,
      },
      {
        path: "/login",
        element: <LoginPage />,
      },
      // 로그인 없이 열린다 (스토어 등록정보에 쓰는 주소)
      { path: "/privacy", element: <PrivacyPolicyPage /> },
      { path: "/account-deletion", element: <AccountDeletionPage /> },
      {
        path: "/login/oauth2/code/kakao",
        element: <Login />,
      },
      {
        path: "/login/oauth2/code/google",
        element: <Login />,
      },
      {
        element: <ProtectedRoute />,
        children: [
          { path: "/concert-records", element: <ConcertTimelinePage /> },
          { path: "/concert-records/new", element: <ConcertFormPage /> },
          { path: "/concert-records/:id", element: <ConcertDetailPage /> },
          {
            path: "/concert-records/:id/review",
            element: <ConcertReviewPage />,
          },
          {
            path: "/concert-records/:id/setlist",
            element: <ConcertSetlistPage />,
          },
          { path: "/concert-records/:id/edit", element: <ConcertFormPage /> },
          {
            path: "/portfolio",
            element: <PortfolioPage />,
          },
          {
            path: "/recommand",
            element: <RecommandPage />,
          },
          { path: "/welcome", element: <FirstAlbumPage /> },
          {
            path: "/ai-chat",
            element: <AiChatPage />,
          },
          {
            path: "/ai-chats",
            element: <AiChatsPage />,
          },
          {
            path: "/notifications",
            element: <NotificationsPage />,
          },
          {
            path: "/notification-settings",
            element: <NotificationSettingsPage />,
          },
          {
            path: "/myReview",
            element: <MyReviewPage />,
          },
          {
            path: "/review/write/:id",
            element: <WriteReviewPage />,
          },
          {
            path: "/review/edit/:reviewId",
            element: <EditReviewPage />,
          },
          { path: "/collection/add/:id", element: <AddCollectionsPage /> },
          { path: "/detail/:id", element: <DetailPage /> },
          {
            path: "/collection/:collectionItemId",
            element: <CollectionDetailPage />,
          },
          {
            element: <BackgroundPage />,
            children: [
              { path: "home", element: <HomePage /> },
              { path: "new-releases", element: <NewReleasesPage /> },
              { path: "used-albums", element: <UsedAlbumsPage /> },
              { path: "search", element: <SearchPage /> },
              { path: "collection", element: <CollectionPage /> },
              { path: "myPage", element: <MyPage /> },
            ],
          },
        ],
      },
      // 없는 주소도 같은 규칙으로 보낸다.
      { path: "*", element: <Navigate to="/home" replace /> },
    ],
  },
]);

function App() {
  return <RouterProvider router={router} />;
}

export default App;
