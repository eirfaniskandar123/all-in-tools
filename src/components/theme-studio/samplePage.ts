/** The Bootstrap page shown in the live preview: a navbar, a form with a validation error, a table, badges and buttons. */
export const SAMPLE_PAGE = (name: string) => `
<nav class="navbar navbar-expand bg-body-tertiary border-bottom">
  <div class="container">
    <a class="navbar-brand fw-semibold" href="#">${name.replace(/[<>&"]/g, "")}</a>
    <div class="navbar-nav me-auto">
      <a class="nav-link active" href="#">Orders</a>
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
      <button type="button" class="btn btn-outline-secondary">Cancel</button>
      <button type="button" class="btn btn-primary">Save order</button>
    </div>
  </div>
  <div class="alert alert-success alert-dismissible" role="alert">Order #1042 was saved.<button type="button" class="btn-close" aria-label="Close"></button></div>
  <div class="row g-4">
    <div class="col-md-7">
      <div class="card">
        <div class="card-header bg-transparent fw-semibold">Customer</div>
        <div class="card-body">
          <div class="mb-3"><label class="form-label" for="p-name">Name</label><input class="form-control" id="p-name" value="Aisyah Rahman"></div>
          <div class="mb-3"><label class="form-label" for="p-email">Email</label><input class="form-control is-invalid" id="p-email" value="aisyah@"><div class="invalid-feedback">The email field must be a valid email address.</div></div>
          <div class="mb-3"><label class="form-label" for="p-status">Status</label><select class="form-select" id="p-status"><option>Pending</option><option>Paid</option><option>Shipped</option></select></div>
          <div class="form-check"><input class="form-check-input" type="checkbox" id="p-receipt" checked><label class="form-check-label" for="p-receipt">Email the receipt to the customer</label></div>
        </div>
        <div class="card-footer bg-transparent d-flex gap-2 justify-content-end"><button type="button" class="btn btn-sm btn-outline-primary">Save draft</button><button type="button" class="btn btn-sm btn-primary">Save order</button></div>
      </div>
    </div>
    <div class="col-md-5 d-flex flex-column gap-4">
      <div class="card">
        <div class="card-header bg-transparent fw-semibold">Recent orders</div>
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
      <div class="card">
        <div class="card-body">
          <h2 class="h6 mb-1">Delete order #1039?</h2>
          <p class="small text-body-secondary">The customer was already refunded. This can't be undone.</p>
          <div class="d-flex gap-2"><button type="button" class="btn btn-sm btn-danger">Delete</button><button type="button" class="btn btn-sm btn-outline-secondary">Keep it</button><span class="badge text-bg-info align-self-center ms-auto">Draft</span></div>
        </div>
      </div>
    </div>
  </div>
</main>`;
