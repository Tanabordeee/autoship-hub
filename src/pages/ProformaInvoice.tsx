import { useState } from "react";
import { AppLayout } from "@/components/layout/AppLayout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import Swal from "sweetalert2";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { useToast } from "@/hooks/use-toast";
import { Plus, Trash2, FileDown, Check, X } from "lucide-react";
import { Product, ProformaInvoice as PIType } from "@/types";
import { Textarea } from "@/components/ui/textarea";
import { Calendar22 } from "@/components/ui/datepicker";
export default function ProformaInvoice() {
  const { toast } = useToast();
  const [invoices, setInvoices] = useState<PIType[]>(() => {
    const stored = localStorage.getItem("pap_proforma_invoices");
    return stored ? JSON.parse(stored) : [];
  });

  const [formData, setFormData] = useState({
    consignee: "",
    notifyParty: "",
    shipper: "",
    proformaid: "",
    date: "",
    payment_term: "",
    account_number: "",
    swift_code: "",
    bank: "",
    term_condition: "",
    port_of_discharge: "",
    port_of_loading: "",
  });

  /*
    Omit คืออะไร?
    Omit<T, K>
    สร้าง type ใหม่จาก T
    ตัด key ออก เช่นอันนี้ตัด id ออก
  */
  const [products, setProducts] = useState<Omit<Product, "id">[]>([
    { description: "", unit: "", amountUSD: 0, unitPrice: 0 },
  ]);

  const addProduct = () => {
    setProducts([
      ...products,
      { description: "", unit: "", amountUSD: 0, unitPrice: 0 },
    ]);
  };

  const removeProduct = (index: number) => {
    if (products.length > 1) {
      setProducts(products.filter((_, i) => i !== index));
    }
  };

  const updateProduct = (
    index: number,
    field: keyof Omit<Product, "id">,
    value: string | number
  ) => {
    const updated = [...products];
    updated[index] = { ...updated[index], [field]: value };
    setProducts(updated);
  };

  const calculateTotal = () => {
    return products.reduce((sum, p) => sum + p.amountUSD * p.unitPrice, 0);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    const newInvoice: PIType = {
      id: `PI-${Date.now()}`,
      date: new Date().toISOString().split("T")[0],
      consignee: formData.consignee,
      notifyParty: formData.notifyParty,
      shipper: formData.shipper,
      totalPrice: calculateTotal(),
      products: products.map((p, i) => ({
        ...p,
        id: `PROD-${i}-${Date.now()}`,
      })),
      status: "pending",
    };

    const updatedInvoices = [...invoices, newInvoice];
    setInvoices(updatedInvoices);
    localStorage.setItem(
      "pap_proforma_invoices",
      JSON.stringify(updatedInvoices)
    );

    toast({
      title: "Invoice Created",
      description: `Pro-forma Invoice ${newInvoice.id} has been created`,
    });

    // Reset form
    setFormData({
      consignee: "",
      notifyParty: "",
      shipper: "",
      proformaid: "",
      date: "",
      payment_term: "",
      account_number: "",
      swift_code: "",
      bank: "",
      term_condition: "",
      port_of_discharge: "",
      port_of_loading: "",
    });
    setProducts([{ description: "", unit: "", amountUSD: 0, unitPrice: 0 }]);
  };

  const handleAction = async (id: string, action: "accept" | "reject") => {
    // 🔴 กรณี Reject → ทำเหมือนเดิม
    if (action === "reject") {
      const updated = invoices.map((inv) =>
        inv.id === id ? { ...inv, status: "rejected" } : inv
      ) as PIType[];

      setInvoices(updated);
      localStorage.setItem("pap_proforma_invoices", JSON.stringify(updated));

      toast({
        title: "Invoice Rejected",
        description: `Pro-forma Invoice ${id} has been rejected`,
        variant: "destructive",
      });

      return;
    }

    // 🟢 กรณี Accept → เปิด Swal ให้เลือก approver
    const { value } = await Swal.fire({
      title: "Approve Pro-forma Invoice",
      html: `
      <div style="display:flex; flex-direction:column;">
      <label class="swal2-label">PI Approver <span style="color:red">*</span></label>
      <select id="piApprover" class="swal2-select"   style="
    background-color: #f9fafb;
    border: 1px solid #d1d5db;
    color: #111827;
  ">
        <option value="">Select PI Approver</option>
        <option value="alice">Alice</option>
        <option value="bob">Bob</option>
      </select>
      </div>

      <div style="margin-top:15px">
        <label class="swal2-label">
        Customer Approver (optional)
      </label>
      <select id="customerApprover" class="swal2-select"
      style="
    background-color: #f9fafb;
    border: 1px solid #d1d5db;
    color: #111827;
  ">
        <option value="">Optional</option>
        <option value="customer_a">Customer A</option>
        <option value="customer_b">Customer B</option>
      </select>
      </div>
    `,
      showCancelButton: true,
      focusConfirm: false,
      preConfirm: () => {
        const piApprover = (
          document.getElementById("piApprover") as HTMLSelectElement
        )?.value;

        const customerApprover = (
          document.getElementById("customerApprover") as HTMLSelectElement
        )?.value;

        if (!piApprover) {
          Swal.showValidationMessage("PI Approver is required");
          return;
        }

        return {
          piApprover,
          customerApprover,
        };
      },
    });

    // ถ้ากด cancel
    if (!value) return;

    // ✅ Update invoice
    const updated = invoices.map((inv) =>
      inv.id === id
        ? {
            ...inv,
            status: "accepted",
            piApprover: value.piApprover,
            customerApprover: value.customerApprover || undefined,
          }
        : inv
    ) as PIType[];

    setInvoices(updated);
    localStorage.setItem("pap_proforma_invoices", JSON.stringify(updated));

    toast({
      title: "Invoice Accepted",
      description: `PI ${id} approved by ${value.piApprover}`,
    });
  };

  return (
    <AppLayout allowedRoles={["pi_creator", "admin"]}>
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold text-foreground">
            Pro-forma Invoice
          </h1>
          <p className="text-muted-foreground">
            Create and manage pro-forma invoices
          </p>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Create New Invoice</CardTitle>
            <CardDescription>
              Fill in the details to generate a pro-forma invoice
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="grid gap-6 md:grid-cols-2">
                <div className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="customerName">CONSIGNEE</Label>
                    <Textarea
                      id="customerName"
                      value={formData.consignee}
                      onChange={(e) =>
                        setFormData({ ...formData, consignee: e.target.value })
                      }
                      className="resize-none min-h-[100px]"
                      required
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="location">NOTIFY PARTY</Label>
                    <Textarea
                      id="location"
                      value={formData.notifyParty}
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          notifyParty: e.target.value,
                        })
                      }
                      className="resize-none min-h-[100px]"
                      required
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="shipper">SHIPPER & BENEFICIARY</Label>
                    <Textarea
                      id="shipper"
                      value={formData.shipper}
                      onChange={(e) =>
                        setFormData({ ...formData, shipper: e.target.value })
                      }
                      className="resize-none min-h-[100px]"
                      required
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="term_condition">TERM & CONDITION</Label>
                    <Textarea
                      id="term_condition"
                      value={formData.term_condition}
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          term_condition: e.target.value,
                        })
                      }
                      className="resize-none min-h-[100px]"
                      required
                    />
                  </div>
                </div>

                <div className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="proformaid">PRO-FORMA INVOICE ID</Label>
                    <Input
                      id="proformaid"
                      value={formData.proformaid}
                      onChange={(e) =>
                        setFormData({ ...formData, proformaid: e.target.value })
                      }
                      required
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="date">DATE</Label>
                    <Calendar22
                      date={formData.date ? new Date(formData.date) : undefined}
                      setDate={(date) =>
                        setFormData({
                          ...formData,
                          date: date ? date.toISOString() : "",
                        })
                      }
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="payment_term">PAYMENT TERM</Label>
                    <Input
                      id="payment_term"
                      value={formData.payment_term}
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          payment_term: e.target.value,
                        })
                      }
                      required
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="account_number">ACCOUNT NUMBER</Label>
                    <Input
                      id="account_number"
                      value={formData.account_number}
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          account_number: e.target.value,
                        })
                      }
                      required
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="swift_code">SWIFT CODE</Label>
                    <Input
                      id="swift_code"
                      value={formData.swift_code}
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          swift_code: e.target.value,
                        })
                      }
                      required
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="bank">BANK</Label>
                    <Textarea
                      id="bank"
                      value={formData.bank}
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          bank: e.target.value,
                        })
                      }
                      className="resize-none min-h-[100px]"
                      required
                    />
                  </div>
                </div>
              </div>
              <div>
                <Label htmlFor="port_of_loading">PORT OF LOADING</Label>
                <Input
                  id="port_of_loading"
                  value={formData.port_of_loading}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      port_of_loading: e.target.value,
                    })
                  }
                  required
                />
              </div>
              <div>
                <Label htmlFor="port_of_discharge">PORT OF DISCHARGE</Label>
                <Input
                  id="port_of_discharge"
                  value={formData.port_of_discharge}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      port_of_discharge: e.target.value,
                    })
                  }
                  required
                />
              </div>
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <Label>Products</Label>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={addProduct}
                  >
                    <Plus className="h-4 w-4 mr-2" />
                    Add Product
                  </Button>
                </div>

                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Description</TableHead>
                      <TableHead>Unit</TableHead>
                      <TableHead>Amount (USD)</TableHead>
                      <TableHead>Unit Price</TableHead>
                      <TableHead>Total</TableHead>
                      <TableHead className="w-10"></TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {products.map((product, index) => (
                      <TableRow key={index}>
                        <TableCell>
                          <Input
                            value={product.description}
                            onChange={(e) =>
                              updateProduct(
                                index,
                                "description",
                                e.target.value
                              )
                            }
                            placeholder="Product description"
                          />
                        </TableCell>
                        <TableCell>
                          <Input
                            value={product.unit}
                            onChange={(e) =>
                              updateProduct(index, "unit", e.target.value)
                            }
                            placeholder="Unit"
                          />
                        </TableCell>
                        <TableCell>
                          <Input
                            type="number"
                            value={product.amountUSD}
                            onChange={(e) =>
                              updateProduct(
                                index,
                                "amountUSD",
                                parseFloat(e.target.value) || 0
                              )
                            }
                          />
                        </TableCell>
                        <TableCell>
                          <Input
                            type="number"
                            value={product.unitPrice}
                            onChange={(e) =>
                              updateProduct(
                                index,
                                "unitPrice",
                                parseFloat(e.target.value) || 0
                              )
                            }
                          />
                        </TableCell>
                        <TableCell className="font-medium">
                          $
                          {(
                            product.amountUSD * product.unitPrice
                          ).toLocaleString()}
                        </TableCell>
                        <TableCell>
                          <Button
                            type="button"
                            variant="ghost"
                            size="sm"
                            onClick={() => removeProduct(index)}
                            disabled={products.length === 1}
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>

                <div className="flex justify-end">
                  <div className="text-right">
                    <p className="text-sm text-muted-foreground">
                      Total Amount
                    </p>
                    <p className="text-2xl font-bold">
                      ${calculateTotal().toLocaleString()}
                    </p>
                  </div>
                </div>
              </div>

              <Button type="submit" className="w-full">
                Create Pro-forma Invoice
              </Button>
            </form>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Invoice List</CardTitle>
            <CardDescription>Manage your created invoices</CardDescription>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Invoice ID</TableHead>
                  <TableHead>Date</TableHead>
                  <TableHead>Customer</TableHead>
                  <TableHead>Location</TableHead>
                  <TableHead>Total</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {invoices.length === 0 ? (
                  <TableRow>
                    <TableCell
                      colSpan={7}
                      className="text-center text-muted-foreground"
                    >
                      No invoices created yet
                    </TableCell>
                  </TableRow>
                ) : (
                  invoices.map((invoice) => (
                    <TableRow key={invoice.id}>
                      <TableCell className="font-medium">
                        {invoice.id}
                      </TableCell>
                      <TableCell>{invoice.date}</TableCell>
                      <TableCell>{invoice.consignee}</TableCell>
                      <TableCell>{invoice.notifyParty}</TableCell>
                      <TableCell>
                        ${invoice.totalPrice.toLocaleString()}
                      </TableCell>
                      <TableCell>
                        <span
                          className={`px-2 py-1 rounded-full text-xs font-medium ${
                            invoice.status === "pending"
                              ? "bg-yellow-100 text-yellow-800"
                              : invoice.status === "accepted"
                              ? "bg-green-100 text-green-800"
                              : "bg-red-100 text-red-800"
                          }`}
                        >
                          {invoice.status.charAt(0).toUpperCase() +
                            invoice.status.slice(1)}
                        </span>
                      </TableCell>
                      <TableCell>
                        {invoice.status === "pending" && (
                          <div className="flex gap-2">
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => handleAction(invoice.id, "accept")}
                            >
                              <Check className="h-4 w-4" />
                            </Button>
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => handleAction(invoice.id, "reject")}
                            >
                              <X className="h-4 w-4" />
                            </Button>
                            <Button size="sm" variant="outline">
                              <FileDown className="h-4 w-4" />
                            </Button>
                          </div>
                        )}
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      </div>
    </AppLayout>
  );
}
