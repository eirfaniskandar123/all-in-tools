/**
 * The Bootstrap page shown in the live preview: a top bar, clickable number cards, a form with a
 * validation error, a table, an accordion, a menu, a pop-up and a toast, so the look and the
 * motion settings can all be seen and tried.
 */
export const SAMPLE_PAGE = (name: string) => `
<nav class="navbar navbar-expand bg-body-tertiary border-bottom">
  <div class="container">
    <a class="navbar-brand fw-semibold" href="#">${name.replace(/[<>&"]/g, "")}</a>
    <div class="navbar-nav me-auto">
      <a class="nav-link active" aria-current="page" href="#">Orders</a>
      <a class="nav-link" href="#">Customers</a>
      <a class="nav-link d-none d-sm-block" href="#">Reports</a>
    </div>
    <button type="button" class="btn btn-sm btn-outline-secondary">Light / dark</button>
  </div>
</nav>
<main class="container py-4">
  <div class="d-flex flex-wrap align-items-center justify-content-between gap-3 mb-4">
    <div>
      <h1 class="h3 mb-1">New order</h1>
      <p class="text-body-secondary mb-0">Fill in the customer details. You can add items on the next step.</p>
    </div>
    <div class="d-flex flex-wrap gap-2">
      <div class="dropdown">
        <button type="button" class="btn btn-outline-secondary dropdown-toggle" data-bs-toggle="dropdown" aria-expanded="false">Export</button>
        <ul class="dropdown-menu dropdown-menu-end">
          <li><a class="dropdown-item" href="#">Orders as CSV</a></li>
          <li><a class="dropdown-item" href="#">Orders as PDF</a></li>
          <li><hr class="dropdown-divider"></li>
          <li><a class="dropdown-item text-danger" href="#">Delete draft</a></li>
        </ul>
      </div>
      <button type="button" class="btn btn-primary" data-bs-toggle="modal" data-bs-target="#pt-new-order">Save order</button>
    </div>
  </div>
  <div class="alert alert-success alert-dismissible" role="alert">Order #1042 was saved.<button type="button" class="btn-close" data-bs-dismiss="alert" aria-label="Close"></button></div>
  <div class="row g-3 mb-4">
    <div class="col-sm-4"><a href="#" class="card h-100 pt-card-link text-reset text-decoration-none"><div class="card-body"><div class="small text-body-secondary">Sales today</div><div class="fs-4 fw-semibold">RM 4,280</div><div class="small"><span class="text-success fw-medium">▲ +12%</span> <span class="text-body-secondary">vs yesterday</span></div></div></a></div>
    <div class="col-sm-4"><a href="#" class="card h-100 pt-card-link text-reset text-decoration-none"><div class="card-body"><div class="small text-body-secondary">Orders</div><div class="fs-4 fw-semibold">36</div><div class="small"><span class="text-danger fw-medium">▼ -3</span> <span class="text-body-secondary">vs yesterday</span></div></div></a></div>
    <div class="col-sm-4"><a href="#" class="card h-100 pt-card-link text-reset text-decoration-none"><div class="card-body"><div class="small text-body-secondary">To ship</div><div class="fs-4 fw-semibold">9</div><div class="small text-body-secondary">2 are late</div></div></a></div>
  </div>
  <div class="row g-4">
    <div class="col-md-7">
      <div class="card">
        <div class="card-header">Customer</div>
        <div class="card-body">
          <div class="mb-3"><label class="form-label" for="p-name">Name</label><input class="form-control" id="p-name" value="Aisyah Rahman"></div>
          <div class="mb-3"><label class="form-label" for="p-email">Email</label><input class="form-control is-invalid" id="p-email" value="aisyah@"><div class="invalid-feedback">The email field must be a valid email address.</div></div>
          <div class="mb-3"><label class="form-label" for="p-status">Status</label><select class="form-select" id="p-status"><option>Pending</option><option>Paid</option><option>Shipped</option></select></div>
          <div class="form-check"><input class="form-check-input" type="checkbox" id="p-receipt" checked><label class="form-check-label" for="p-receipt">Email the receipt to the customer</label></div>
        </div>
        <div class="card-footer d-flex gap-2 justify-content-end"><button type="button" class="btn btn-sm btn-outline-primary">Save draft</button><button type="button" class="btn btn-sm btn-primary" data-pt-toast="#pt-toast">Save order</button></div>
      </div>
    </div>
    <div class="col-md-5 d-flex flex-column gap-4">
      <div class="card">
        <div class="card-header">Recent orders</div>
        <div class="table-responsive">
          <table class="table align-middle mb-0">
            <thead><tr><th>Order</th><th>Status</th><th class="text-end">Total</th></tr></thead>
            <tbody>
              <tr><td><a href="#">#1041</a></td><td><span class="badge text-bg-success">Paid</span></td><td class="text-end text-nowrap">128.00</td></tr>
              <tr><td><a href="#">#1040</a></td><td><span class="badge text-bg-warning">Pending</span></td><td class="text-end text-nowrap">64.50</td></tr>
              <tr><td><a href="#">#1039</a></td><td><span class="badge text-bg-secondary">Refunded</span></td><td class="text-end text-nowrap">210.00</td></tr>
            </tbody>
          </table>
        </div>
      </div>
      <div class="accordion">
        <div class="accordion-item">
          <h2 class="accordion-header"><button type="button" class="accordion-button collapsed" data-bs-toggle="collapse" data-bs-target="#pt-faq-1" aria-expanded="false" aria-controls="pt-faq-1">When do late orders ship?</button></h2>
          <div id="pt-faq-1" class="accordion-collapse collapse"><div class="accordion-body small">First thing tomorrow by express, at no extra cost to the customer.</div></div>
        </div>
        <div class="accordion-item">
          <h2 class="accordion-header"><button type="button" class="accordion-button collapsed" data-bs-toggle="collapse" data-bs-target="#pt-faq-2" aria-expanded="false" aria-controls="pt-faq-2">Who sees order notes?</button></h2>
          <div id="pt-faq-2" class="accordion-collapse collapse"><div class="accordion-body small">Everyone on your team. Customers never see them.</div></div>
        </div>
      </div>
    </div>
  </div>
</main>
<div class="modal fade" id="pt-new-order" tabindex="-1" aria-labelledby="pt-new-order-title" aria-hidden="true">
  <div class="modal-dialog modal-dialog-centered">
    <div class="modal-content">
      <div class="modal-header"><h2 class="modal-title h5" id="pt-new-order-title">Save order #1043?</h2><button type="button" class="btn-close" data-bs-dismiss="modal" aria-label="Close"></button></div>
      <div class="modal-body">The customer gets an email with the receipt.</div>
      <div class="modal-footer"><button type="button" class="btn btn-outline-secondary" data-bs-dismiss="modal">Keep editing</button><button type="button" class="btn btn-primary" data-bs-dismiss="modal" data-pt-toast="#pt-toast">Save order</button></div>
    </div>
  </div>
</div>
<div class="toast-container position-fixed bottom-0 end-0 p-3">
  <div class="toast" id="pt-toast" data-pt-replay role="status" aria-live="polite" aria-atomic="true">
    <div class="d-flex"><div class="toast-body">Order #1043 was saved.</div><button type="button" class="btn-close me-2 m-auto" data-bs-dismiss="toast" aria-label="Close"></button></div>
  </div>
</div>`;
