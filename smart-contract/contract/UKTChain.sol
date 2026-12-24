    // SPDX-License-Identifier: MIT
pragma solidity 0.8.20;

// =============================================
// SMART CONTRACT UKTCHAIN
// Sistem Pembayaran UKT Berbasis Blockchain
// =============================================

contract UKTChain {

    // =============================================
    // 1. STATE VARIABLES
    // =============================================

    address public admin;

    bool private locked;
    uint256 public studentCount;
    uint256 public invoiceCount;
    uint256 public fundsAvailable;


    // =============================================
    // 2. STRUCT DATA
    // =============================================

    struct Student {
        uint256 studentId;
        address walletAddress;
        bool isRegistered;
    }

    struct Invoice {
        uint256 invoiceId;
        uint256 studentId;
        uint256 amount;
        uint256 semester;
        string metadataCID;
        bool isPaid;
    }


    // =============================================
    // 3. MAPPING
    // =============================================

    mapping(uint256 => Student) public students;

    mapping(uint256 => Invoice) public invoices;

    mapping(address => bool) public registeredWallets;


    // =============================================
    // 4. ARRAY
    // =============================================

    uint256[] public studentIds;

    uint256[] public invoiceIds;

    // =============================================
    // 5. EVENTS
    // =============================================

    event StudentRegistered(
        uint256 indexed studentId,
        address indexed walletAddress
    );

    event InvoiceCreated(
        uint256 indexed invoiceId,
        uint256 indexed studentId,
        uint256 amount
    );

    event InvoicePaid(
        uint256 indexed invoiceId,
        uint256 indexed studentId,
        address indexed payer,
        uint256 amount
    );

    event FundsWithdrawn(
        address indexed admin,
        uint256 amount
    );


    // =============================================
    // 6. MODIFIER
    // =============================================

    modifier onlyAdmin() {
        require(
            msg.sender == admin,
            "Hanya admin yang boleh melakukan ini"
        );
        _;
    }

    modifier nonReentrant() {
        require(!locked, "Transaksi sedang berlangsung");

        locked = true;

        _;

        locked = false;
    }


    // =============================================
    // 7. CONSTRUCTOR
    // =============================================

    constructor() {
        admin = msg.sender;
    }


    // =============================================
    // 8. FUNGSI REGISTRASI MAHASISWA
    // =============================================

    function registerStudent(
        uint256 _studentId,
        address _walletAddress
    ) public onlyAdmin {

        require(
            _studentId > 0,
            "ID mahasiswa tidak valid"
        );

        require(
            _walletAddress != address(0),
            "Alamat wallet tidak valid"
        );

        require(
            !students[_studentId].isRegistered,
            "Mahasiswa sudah terdaftar"
        );

        require(
            !registeredWallets[_walletAddress],
            "Wallet sudah digunakan"
        );

        students[_studentId] = Student({
            studentId: _studentId,
            walletAddress: _walletAddress,
            isRegistered: true
        });

        registeredWallets[_walletAddress] = true;

        // Menambahkan ID ke dalam array
        studentIds.push(_studentId);

        studentCount++; 

        emit StudentRegistered(
            _studentId,
            _walletAddress
        );
    }


    // =============================================
    // 9. FUNGSI PEMBUATAN TAGIHAN UKT
    // =============================================

    function createInvoice(
        uint256 _studentId,
        uint256 _amount,
        uint256 _semester,
        string memory _metadataCID
    ) public onlyAdmin {

        require(
            students[_studentId].isRegistered,
            "Mahasiswa belum terdaftar"
        );

        require(
            _amount > 0,
            "Nominal tagihan harus lebih dari nol"
        );

        require(
            _semester > 0,
            "Semester tidak valid"
        );

        require(
            bytes(_metadataCID).length > 0,
            "CID tidak boleh kosong"
        );

        invoiceCount++;

        invoices[invoiceCount] = Invoice({
            invoiceId: invoiceCount,
            studentId: _studentId,
            amount: _amount,
            semester: _semester,
            metadataCID: _metadataCID,
            isPaid: false
        });

        // Menambahkan ID tagihan ke array
        invoiceIds.push(invoiceCount);

        emit InvoiceCreated(
            invoiceCount,
            _studentId,
            _amount
        );
    }


    // =============================================
    // 10. FUNGSI PEMBAYARAN UKT
    // =============================================

    function payInvoice(
        uint256 _invoiceId
    ) public payable {

        require(
            _invoiceId > 0 && _invoiceId <= invoiceCount,
            "Invoice tidak ditemukan"
        );

        Invoice storage invoice = invoices[_invoiceId];

        require(
            !invoice.isPaid,
            "Invoice sudah dibayar"
        );

        require(
            students[invoice.studentId].walletAddress == msg.sender,
            "Wallet bukan pemilik tagihan"
        );

        require(
            msg.value == invoice.amount,
            "Nominal pembayaran tidak sesuai"
        );

        // EFFECTS: Mengubah status pembayaran
        // EFFECTS
        invoice.isPaid = true;
        fundsAvailable += msg.value;

        // EVENT: Mencatat pembayaran
        emit InvoicePaid(
            _invoiceId,
            invoice.studentId,
            msg.sender,
            msg.value
        );
    }


    function getStudentIds()
        public
        view
        returns (uint256[] memory)
    {
        return studentIds;
    }

    function getInvoiceIds()
        public
        view
        returns (uint256[] memory)
    {
        return invoiceIds;
    }


    function withdrawFunds()
    public
    onlyAdmin
    nonReentrant
{
    // CHECKS
    uint256 amount = fundsAvailable;

    require(
        amount > 0,
        "Tidak ada dana untuk ditarik"
    );

    // EFFECTS
    fundsAvailable = 0;

    // INTERACTIONS
    (bool success, ) = payable(admin).call{
        value: amount
    }("");

    require(
        success,
        "Penarikan dana gagal"
    );

    emit FundsWithdrawn(admin, amount);
}

}
=======

// SPDX-License-Identifier: MIT
pragma solidity 0.8.20;

// =============================================
// SMART CONTRACT UKTCHAIN
// Sistem Pembayaran UKT Berbasis Blockchain
// =============================================

contract UKTChain {

    // =============================================
    // 1. STATE VARIABLES
    // =============================================

    address public admin;

    bool private locked;
    uint256 public studentCount;
    uint256 public invoiceCount;
    uint256 public fundsAvailable;


    // =============================================
    // 2. STRUCT DATA
    // =============================================

    struct Student {
        uint256 studentId;
        address walletAddress;
        bool isRegistered;
    }

    struct Invoice {
        uint256 invoiceId;
        uint256 studentId;
        uint256 amount;
        uint256 semester;
        string metadataCID;
        bool isPaid;
    }


    // =============================================
    // 3. MAPPING
    // =============================================

    mapping(uint256 => Student) public students;

    mapping(uint256 => Invoice) public invoices;

    mapping(address => bool) public registeredWallets;


    // =============================================
    // 4. ARRAY
    // =============================================

    uint256[] public studentIds;

    uint256[] public invoiceIds;

    // =============================================
    // 5. EVENTS
    // =============================================

    event StudentRegistered(
        uint256 indexed studentId,
        address indexed walletAddress
    );

    event InvoiceCreated(
        uint256 indexed invoiceId,
        uint256 indexed studentId,
        uint256 amount
    );

    event InvoicePaid(
        uint256 indexed invoiceId,
        uint256 indexed studentId,
        address indexed payer,
        uint256 amount
    );

    event FundsWithdrawn(
        address indexed admin,
        uint256 amount
    );


    // =============================================
    // 6. MODIFIER
    // =============================================

    modifier onlyAdmin() {
        require(
            msg.sender == admin,
            "Hanya admin yang boleh melakukan ini"
        );
        _;
    }

    modifier nonReentrant() {
        require(!locked, "Transaksi sedang berlangsung");

        locked = true;

        _;

        locked = false;
    }


    // =============================================
    // 7. CONSTRUCTOR
    // =============================================

    constructor() {
        admin = msg.sender;
    }


    // =============================================
    // 8. FUNGSI REGISTRASI MAHASISWA
    // =============================================

    function registerStudent(
        uint256 _studentId,
        address _walletAddress
    ) public onlyAdmin {

        require(
            _studentId > 0,
            "ID mahasiswa tidak valid"
        );

        require(
            _walletAddress != address(0),
            "Alamat wallet tidak valid"
        );

        require(
            !students[_studentId].isRegistered,
            "Mahasiswa sudah terdaftar"
        );

        require(
            !registeredWallets[_walletAddress],
            "Wallet sudah digunakan"
        );

        students[_studentId] = Student({
            studentId: _studentId,
            walletAddress: _walletAddress,
            isRegistered: true
        });

        registeredWallets[_walletAddress] = true;

        // Menambahkan ID ke dalam array
        studentIds.push(_studentId);

        studentCount++; 

        emit StudentRegistered(
            _studentId,
            _walletAddress
        );
    }


    // =============================================
    // 9. FUNGSI PEMBUATAN TAGIHAN UKT
    // =============================================

    function createInvoice(
        uint256 _studentId,
        uint256 _amount,
        uint256 _semester,
        string memory _metadataCID
    ) public onlyAdmin {

        require(
            students[_studentId].isRegistered,
            "Mahasiswa belum terdaftar"
        );

        require(
            _amount > 0,
            "Nominal tagihan harus lebih dari nol"
        );

        require(
            _semester > 0,
            "Semester tidak valid"
        );

        require(
            bytes(_metadataCID).length > 0,
            "CID tidak boleh kosong"
        );

        invoiceCount++;

        invoices[invoiceCount] = Invoice({
            invoiceId: invoiceCount,
            studentId: _studentId,
            amount: _amount,
            semester: _semester,
            metadataCID: _metadataCID,
            isPaid: false
        });

        // Menambahkan ID tagihan ke array
        invoiceIds.push(invoiceCount);

        emit InvoiceCreated(
            invoiceCount,
            _studentId,
            _amount
        );
    }


    // =============================================
    // 10. FUNGSI PEMBAYARAN UKT
    // =============================================

    function payInvoice(
        uint256 _invoiceId
    ) public payable {

        require(
            _invoiceId > 0 && _invoiceId <= invoiceCount,
            "Invoice tidak ditemukan"
        );

        Invoice storage invoice = invoices[_invoiceId];

        require(
            !invoice.isPaid,
            "Invoice sudah dibayar"
        );

        require(
            students[invoice.studentId].walletAddress == msg.sender,
            "Wallet bukan pemilik tagihan"
        );

        require(
            msg.value == invoice.amount,
            "Nominal pembayaran tidak sesuai"
        );

        // EFFECTS: Mengubah status pembayaran
        // EFFECTS
        invoice.isPaid = true;
        fundsAvailable += msg.value;

        // EVENT: Mencatat pembayaran
        emit InvoicePaid(
            _invoiceId,
            invoice.studentId,
            msg.sender,
            msg.value
        );
    }


    function getStudentIds()
        public
        view
        returns (uint256[] memory)
    {
        return studentIds;
    }

    function getInvoiceIds()
        public
        view
        returns (uint256[] memory)
    {
        return invoiceIds;
    }


    function withdrawFunds()
    public
    onlyAdmin
    nonReentrant
{
    // CHECKS
    uint256 amount = fundsAvailable;

    require(
        amount > 0,
        "Tidak ada dana untuk ditarik"
    );

    // EFFECTS
    fundsAvailable = 0;

    // INTERACTIONS
    (bool success, ) = payable(admin).call{
        value: amount
    }("");

    require(
        success,
        "Penarikan dana gagal"
    );

    emit FundsWithdrawn(admin, amount);
}

}
>>>>>>> 59b07872c12c34cb67079e6fd8415d55c9bcf214
