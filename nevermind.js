const { jsPDF } = require("jspdf");

const doc = new jsPDF();

doc.setFontSize(18);
doc.text("Rajalakshmi Institute of Technology", 105, 20, { align: 'center' });
doc.setFontSize(16);
doc.text("Gate Pass", 105, 30, { align: 'center' });
doc.setFontSize(12);
doc.text("Name: Yoganath", 20, 50);
doc.text("Dept: CSE", 20, 60);
doc.text("Reason: Fever", 20, 70);
doc.line(20, 80, 190, 80);
doc.text("Date: __________", 20, 90);
doc.text("Signature: __________", 20, 100);
doc.text("Authorized Signatory: __________", 20, 110);
doc.save("GatePass_Yoganath.pdf");
//42f46cf4e832dce39e7fc8eed057bc4efbeba2c7cc07b7661c2a96b76c110f46
 

the eyes chico, they never lie