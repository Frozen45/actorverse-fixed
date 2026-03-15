import { Toaster } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import NotFound from "@/pages/NotFound";
import { Route, Switch } from "wouter";
import ErrorBoundary from "./components/ErrorBoundary";
import { ThemeProvider } from "./contexts/ThemeContext";
import { LanguageProvider } from "./contexts/LanguageContext";
import Home from "./pages/Home";
import Catalog from "./pages/Catalog";
import ActorDetails from "./pages/ActorDetails";
import Cart from "./pages/Cart";
import BuyerDashboard from "./pages/BuyerDashboard";
import SellerDashboard from "./pages/SellerDashboard";
import OrderSuccess from "./pages/OrderSuccess";
import KYCVerification from "./pages/KYCVerification";
import AdminPanel from "./pages/AdminPanel";
import BecomeASeller from "./pages/BecomeASeller";
import SellerProfile from "./pages/SellerProfile";
import Messages from "./pages/Messages";
import SellerDocuments from "./pages/SellerDocuments";
import LicenseRequest from "./pages/LicenseRequest";

function Router() {
  return (
    <Switch>
      <Route path={"/"} component={Home} />
      <Route path={"/catalog"} component={Catalog} />
      <Route path={"/404"} component={NotFound} />
      {/* Placeholder routes for future implementation */}
      <Route path={"/dashboard"} component={BuyerDashboard} />
      <Route path={"/seller-dashboard"} component={SellerDashboard} />
      <Route path={"/become-seller"} component={BecomeASeller} />
      <Route path={"/actor/:id"} component={ActorDetails} />
      <Route path={"/cart"} component={Cart} />
      <Route path={"/order-success"} component={OrderSuccess} />
      <Route path={"/kyc-verification"} component={KYCVerification} />
      <Route path={"/admin"} component={AdminPanel} />
      <Route path={"/seller/:id"} component={(props) => <SellerProfile sellerId={props.params.id} />} />
      <Route path={"/messages"} component={Messages} />
      <Route path={"/:seller/documents"} component={SellerDocuments} />
      <Route path={"/license-request/:licenseTermId"} component={LicenseRequest} />
      {/* Final fallback route */}
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <ErrorBoundary>
      <LanguageProvider>
        <ThemeProvider defaultTheme="dark">
          <TooltipProvider>
            <Toaster />
            <Router />
          </TooltipProvider>
        </ThemeProvider>
      </LanguageProvider>
    </ErrorBoundary>
  );
}

export default App;
