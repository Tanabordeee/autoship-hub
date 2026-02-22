import { Fragment } from "react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Trash2 } from "lucide-react";
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from "@/components/ui/table";
import { PiItemForm } from "@/types";

interface ProductTableProps {
    items: PiItemForm[];
    updatePiItem: <K extends keyof PiItemForm>(index: number, field: K, value: PiItemForm[K]) => void;
    calculateTotal: () => number;
    addProduct: () => void;
    removeProduct: (index: number) => void;
}

export function ProductTable({ items, updatePiItem, calculateTotal, addProduct, removeProduct }: ProductTableProps) {
    return (
        <div className="space-y-4">
            <div className="flex items-center justify-between">
                <Label>Products</Label>
                <Button type="button" onClick={addProduct}>Add Product</Button>
            </div>

            <Table>
                <TableHeader>
                    <TableRow>
                        <TableHead>Description</TableHead>
                        <TableHead>Unit</TableHead>
                        <TableHead>Unit Price</TableHead>
                        <TableHead>Amount (USD)</TableHead>
                        <TableHead className="w-10" />
                    </TableRow>
                </TableHeader>

                <TableBody>
                    {items.map((item, index) => (
                        <Fragment key={index}>
                            {/* 🔹 MAIN PRODUCT ROW */}
                            <TableRow className="border-t-4 border-muted bg-muted/30">
                                <TableCell>
                                    <Input
                                        placeholder="Product description"
                                        value={item.description}
                                        onChange={(e) =>
                                            updatePiItem(index, "description", e.target.value)
                                        }
                                    />
                                </TableCell>

                                <TableCell>
                                    <Input
                                        type="number"
                                        value={item.unit || ""}
                                        onChange={(e) =>
                                            updatePiItem(index, "unit", Number(e.target.value))
                                        }
                                    />
                                </TableCell>

                                <TableCell>
                                    <Input
                                        type="number"
                                        value={item.unit_price || ""}
                                        onChange={(e) =>
                                            updatePiItem(index, "unit_price", Number(e.target.value))
                                        }
                                    />
                                </TableCell>

                                <TableCell>
                                    <span className="font-medium">
                                        ${(item.amount_in_usd || 0).toLocaleString()}
                                    </span>
                                </TableCell>
                                <TableCell>
                                    {items.length > 1 && (
                                        <Button
                                            type="button"
                                            variant="ghost"
                                            size="icon"
                                            onClick={() => removeProduct(index)}
                                            className="h-8 w-8 text-destructive hover:text-destructive/90 hover:bg-destructive/10"
                                        >
                                            <Trash2 className="h-4 w-4" />
                                        </Button>
                                    )}
                                </TableCell>
                            </TableRow>
                            <TableRow>
                                <TableCell>
                                    <Label>Freight</Label>
                                </TableCell>

                                <TableCell>
                                    <Input
                                        type="number"
                                        placeholder="Unit"
                                        value={item.freight_unit}
                                        onChange={(e) =>
                                            updatePiItem(index, "freight_unit", Number(e.target.value))
                                        }
                                    />
                                </TableCell>


                                <TableCell>
                                    <Input
                                        type="number"
                                        placeholder="Unit Price"
                                        value={item.freight_unit_price}
                                        onChange={(e) =>
                                            updatePiItem(index, "freight_unit_price", Number(e.target.value))
                                        }
                                    />
                                </TableCell>

                                <TableCell className="font-medium">
                                    ${(item.freight_amount || 0).toLocaleString()}
                                </TableCell>

                                <TableCell />
                            </TableRow>

                            {/* 🔹 INSURANCE ROW (6 columns) */}
                            <TableRow>
                                <TableCell>
                                    <Label >Insurance</Label>
                                </TableCell>

                                <TableCell>
                                    <Input
                                        type="number"
                                        placeholder="Unit"
                                        value={item.insurance_unit}
                                        onChange={(e) =>
                                            updatePiItem(index, "insurance_unit", Number(e.target.value))
                                        }
                                    />
                                </TableCell>
                                <TableCell>
                                    <Input
                                        type="number"
                                        placeholder="Unit Price"
                                        value={item.insurance_unit_price}
                                        onChange={(e) =>
                                            updatePiItem(index, "insurance_unit_price", Number(e.target.value))
                                        }
                                    />
                                </TableCell>

                                <TableCell className="font-medium">
                                    ${(item.insurance_amount || 0).toLocaleString()}
                                </TableCell>

                                <TableCell />
                            </TableRow>

                            {/* 🔸 Year of Manufacture */}
                            <TableRow>
                                <TableCell colSpan={6}>
                                    <Label>Year of Manufacture</Label>
                                    <Input
                                        placeholder="Year of Manufacture"
                                        value={item.year_of_manufacture}
                                        onChange={(e) =>
                                            updatePiItem(index, "year_of_manufacture", e.target.value)
                                        }
                                        className="mt-2"
                                    />
                                </TableCell>
                            </TableRow>

                            {/* 🔸 Chassis */}
                            <TableRow>
                                <TableCell colSpan={6}>
                                    <Label>Chassis</Label>
                                    <Input
                                        placeholder="Chassis"
                                        value={item.chassis}
                                        onChange={(e) =>
                                            updatePiItem(index, "chassis", e.target.value)
                                        }
                                        className="mt-2"
                                    />
                                </TableCell>
                            </TableRow>

                            {/* 🔹 FREIGHT ROW (6 columns) */}

                            {/* 🔸 HS CODE */}
                            <TableRow>
                                <TableCell colSpan={6}>
                                    <Label>HS CODE</Label>
                                    <Input
                                        placeholder="HS CODE"
                                        value={item.hs_code}
                                        onChange={(e) =>
                                            updatePiItem(index, "hs_code", e.target.value)
                                        }
                                        className="mt-2"
                                    />
                                </TableCell>
                            </TableRow>
                        </Fragment>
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
    )
}
