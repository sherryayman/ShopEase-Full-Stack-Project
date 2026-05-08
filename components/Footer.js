export default function Footer() {
  return (
    <footer className="footer mt-auto">
      <div className="container">
        <div className="row">
          <div className="col-md-4">
            <h5>ShopEase</h5>
            <p className="text-secondary">Your favorite online store.</p>
          </div>
          <div className="col-md-4">
            <h5>Links</h5>
            <ul className="list-unstyled">
              <li><a href="/products" className="text-secondary text-decoration-none">Shop</a></li>
              <li><a href="/categories" className="text-secondary text-decoration-none">Categories</a></li>
            </ul>
          </div>
          <div className="col-md-4">
            <h5>Contact</h5>
            <p className="text-secondary">support@shopease.com</p>
          </div>
        </div>
        <hr className="border-secondary" />
        <p className="text-center mb-0 text-secondary">
          © {new Date().getFullYear()} ShopEase. All rights reserved.
        </p>
      </div>
    </footer>
  );
}
