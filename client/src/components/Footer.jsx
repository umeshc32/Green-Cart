import { assets } from "../assets/assets";

const Footer = () => {
    return (
        < >
            <style>{`
                @import url('https://fonts.googleapis.com/css2?family=Poppins:ital,wght@0,100;0,200;0,300;0,400;0,500;0,600;0,700;0,800;0,900;1,100;1,200;1,300;1,400;1,500;1,600;1,700;1,800;1,900&display=swap');
            
                * {
                    font-family: 'Poppins', sans-serif;
                }
            `}</style>
            
            <footer className="px-6 md:px-16 lg:px-24 xl:px-32 w-full text-sm text-slate-500 bg-white pt-10 mt-24 bg-primary-10">
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-14">
                    <div className="sm:col-span-2 lg:col-span-1">
                      <img src={assets.logo} alt="logo" />
                        <p className="text-sm/7 mt-6">We deliver fresh groceries and snacks straight to your door. Trusted by thousands, we aim to make your door. Trusted by thousands, we aim to make your shipping experience simple and affordable. </p>
                    </div>
                    <div className="flex flex-col lg:items-center lg:justify-center">
                        <div className="flex flex-col text-sm space-y-2.5">
                            <h2 className="font-semibold mb-5 text-gray-800">Quick Links</h2>
                            <a className="hover:text-slate-600 transition" href="#">Home</a>
                            <a className="hover:text-slate-600 transition" href="#">Best Sellers</a>
                            <a className="hover:text-slate-600 transition" href="#">Contact us</a>
                            <a className="hover:text-slate-600 transition" href="#">FAQs</a>
                        </div>
                    </div>

                     <div className="flex flex-col text-sm space-y-2.5">
                            <h2 className="font-semibold mb-5 text-gray-800">Need help?</h2>
                            <a className="hover:text-slate-600 transition" href="#">Delivery Information</a>
                            <a className="hover:text-slate-600 transition" href="#">Return & Refund Policy</a>
                            <a className="hover:text-slate-600 transition" href="#">Payment Methods</a>
                            <a className="hover:text-slate-600 transition" href="#">Track your Order</a>
                        </div>

                         <div className="flex flex-col text-sm space-y-2.5">
                            <h2 className="font-semibold mb-5 text-gray-800">Follow Us</h2>
                            <a className="hover:text-slate-600 transition" href="#">Instagram</a>
                            <a className="hover:text-slate-600 transition" href="#">X</a>
                            <a className="hover:text-slate-600 transition" href="#">FaceBook</a>
                            <a className="hover:text-slate-600 transition" href="#">YouTube</a>
                        </div>
                   
                </div>
                <p className="py-4 text-center border-t mt-6 border-slate-200">
                    Copyright {new Date().getFullYear()} © All Right Reserved.
                </p>
            </footer>
        </>
    );
};

export default Footer;