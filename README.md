# Finalyze

## About

Finalyze is an intelligent stock analysis platform designed to simplify complex financial decisions through data-driven insights and machine learning. With traditional stock analysis methods being time-consuming, technical, and often costly, Finalyze bridges the gap for both novice and experienced investors by providing accessible, automated tools for stock price prediction, clustering, and stock pair analysis.

Built for retail investors, financial analysts, and quantitative traders, Finalyze enables users to explore historical stock data, generate forecasts using multiple machine learning models (XGBoost, Random Forest, Linear Regression), and visualize relationships between stocks with intuitive charts. Users can save, manage, and review their analyses, while engaging in a collaborative environment through a review and feedback system.


## Key Features

- 📈 **Stock Price Prediction** with ML models (XGBoost, Random Forest, Linear Regression)
- 🔗 **Stock Clustering** by Seasonal Trends, Returns & Volatility
- 🔍 **Association Pairing** for detailed stock relationship analysis
- 💾 **Save Analyses** to view, download, and manage results
- 📝 **User Reviews** with edit, delete, and report functionality
- 🔔 **Real-Time Notifications** for system feedback
- 🔒 Secure authentication and data protection

## Tech Stack

- **Frontend:** Vue.js, HTML, CSS
- **Backend:** Node.js, Firebase Functions
- **APIs:** Yahoo Finance

## Relavant Links

Website address: https://loginsignup-445c2.web.app

Github Address: https://github.com/BT3103AppDev1/l2-finaltermproject-group_26

SCRUM Excel: https://docs.google.com/spreadsheets/d/1s3Ia2ynEU_mYAhDfzcPysCYJg5e6PkcqBfTXNeLH16U/edit?gid=0#gid=0 

Video: https://drive.google.com/drive/folders/1nF8uAt9bs5ylJuCikKJ5dr6PZfOOWK-p?usp=sharing 


## Test User Credentials

Test user email: boonzyyy00@gmail.com

Test user password: Bt3013_2025!!!G26


## User Guide

To test the app’s analysis functionalities, please follow these steps:

1. Download the two files from: https://drive.google.com/drive/folders/1aMAqiTajYP5SOBuwia5lujIsfTdmAc1N?usp=sharing
2. Open your terminal and set the directory to where the files were downloaded.
3. Run the following command:
```sh
node firebase.mjs
```


## For Developers

### To clone the repository to local computer
```bash
# Clone this repository
git clone https://github.com/BT3103AppDev1/l2-finaltermproject-group_26.git

# Navigate to the project directory
cd l2-finaltermproject-group_26

# Install dependencies
npm install

# Run the development server
npm run dev
```
### File Saver

Used to save CSV files

```sh
npm install file-saver @types/file-saver --save
```

### Fetch Data Script

To run the `fetch_data.js` script, use the following command in your terminal:

```sh
node src/fetch_data.js
```
