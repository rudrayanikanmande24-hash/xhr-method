const cl = console.log;

const postForm = document.getElementById('postForm');
const titleControl = document.getElementById('title');
const bodyControl = document.getElementById('body');
const userIdControl = document.getElementById('userId');
const postSubmitBtn = document.getElementById('postSubmitBtn');
const postUpdatebtn = document.getElementById('postUpdatebtn');
const spinner = document.getElementById('spinner');

const blogContainer = document.getElementById('blogContainer');

const snackBar = (msg,icon)=>{
    Swal.fire({
        title:msg,
        icon:icon,
        timer:3000
    })
} 

let BASE_URL = 'https://jsonplaceholder.typicode.com/';

let POST_URL = `${BASE_URL}/posts`;


const templating = arr =>{
    let result ='';

    arr.forEach(ele => {
       result += `<div class="col-md-4 mb-4">
                <div class="card h-100" id="${ele.id}">
                    <div class="card-header">
                        <h1 class="m-0">${ele.title}</h1>
                    </div>
                    <div class="card-body">
                        <p class="m-0">${ele.body}</p>
                    </div>
                    <div class="card-footer d-flex justify-content-between">
                        <button onClick="onEdit(this)" class="btn btn-sm btn-outline-primary">Edit</button>
                        <button onClick="onRremove(this)" class="btn btn-sm btn-outline-danger">Remove</button>
                    </div>
                </div>
            </div>
       
       `
    });
    blogContainer.innerHTML = result;
}

const onEdit = (ele) =>{
    cl(ele)
    let Edit_Id = ele.closest('.card').id
    localStorage.setItem("EDIT_ID",Edit_Id)
    

    let EDIT_URL = `${BASE_URL}/posts/${Edit_Id}`
    
    spinner.classList.remove('d-none')
    let xhr = new XMLHttpRequest();

    xhr.open("GET", EDIT_URL)

    xhr.send(null)

    xhr.onload = function(){
        spinner.classList.add('d-none')
        if(xhr.status >= 200 && xhr.status <= 299){
            let obj = JSON.parse(xhr.response)
            cl(obj)
            titleControl.value=obj.title;
            bodyControl.value=obj.body;
            userIdControl.value=obj.userId;
            postSubmitBtn.classList.add('d-none')
            postUpdatebtn.classList.remove('d-none')
        }else{
            cl(xhr.status)
        }
    }

    xhr.onerror=function(){
        cl('Network error')
        spinner.classList.add('d-none')
    }
}  


const onRremove = (ele) =>{

Swal.fire({
  title: "Do you want to remove post?",

  showCancelButton: true,

  denyButtonText: `remove`
}).then((result) => {
  cl(result)
   if(result.isConfirmed){
    spinner.classList.remove('d-none')
     
    let REMOVE_ID = ele.closest('.card').id
    
    
    let REMOVE_URL = `${BASE_URL}/posts/${REMOVE_ID}`
    
    let xhr = new XMLHttpRequest();

    xhr.open('DELETE',REMOVE_URL)

    xhr.send(null)

    xhr.onload=function(){
        spinner.classList.add('d-none')
        if(xhr.status >= 200 && xhr.status <= 299){
            

            ele.closest('.col-md-4').remove()
            snackBar('The post is remove successfully!!!'),'success'
        }else{
            cl('Error')
        }
    }
    xhr.onerror=function(){
    cl('Network error')
    spinner.classList.add('d-none')
   }
  
   }
});


    
}




const fetchPosts = () =>{
    spinner.classList.remove('d-none')
    let xhr = new XMLHttpRequest();



xhr.open("GET", POST_URL,true)

xhr.send(null)

xhr.onload = function(){
    spinner.classList.add('d-none')
    
  if (xhr.status >= 200 && xhr.status <= 299) {
    
    let data = JSON.parse(xhr.response).reverse()
    cl(data)
    templating(data)
} else {
    console.error(xhr.statusText)
}

    xhr.onerror=()=>{
        cl('Network error')
        spinner.classList.add('d-none')
    }
}
}

fetchPosts()

const onPostSubmit = (eve) =>{
    spinner.classList.remove('d-none')
    eve.preventDefault();

    let postObj ={
        title:titleControl.value,
        body:bodyControl.value,
        userId:userIdControl.value
    }
    cl(postObj)
   
    let xhr = new XMLHttpRequest();
    xhr.open('POST',POST_URL);
    xhr.setRequestHeader('Auth','bearer','JWT form Local Storage')
    xhr.setRequestHeader('contetn-type','application/json')
    xhr.send(JSON.stringify(postObj));

    xhr.onload = function(){
        spinner.classList.add('d-none')
        if(xhr.status >= 200 && xhr.status <= 299){
            cl(xhr.responseText)
            let res = JSON.parse(xhr.responseText);  

            let col = document.createElement('div');
            col.className = "col-md-4 mb-4";  
            col.innerHTML = `
                <div class="card h-100" id="${res.id}">
                    <div class="card-header">
                        <h1 class="m-0">${postObj.title}</h1>
                    </div>
                    <div class="card-body">
                        <p class="m-0">${postObj.body}</p>
                    </div>
                    <div class="card-footer d-flex justify-content-between">
                        <button onClick="onEdit(this)" class="btn btn-sm btn-outline-primary">Edit</button>
                        <button onClick="onRremove(this)" class="btn btn-sm btn-outline-danger">Remove</button>
                    </div>
                </div>
            `;
            blogContainer.prepend(col);
            snackBar('New post created successfully!!!'),'success'
        }else{
            cl('Error')
        snackBar('Something went wrong ....!!!','error')
        }
        spinner.classList.add('d-none')
    }
    xhr.onerror=function(){
        cl('error')
        snackBar('Something went wrong ....!!!','error')
        
        spinner.classList.add('d-none')
    }
}

const onUpdate = () => {
    let UPDATED_ID = localStorage.getItem('EDIT_ID');
    let UPDATE_URL = `${BASE_URL}/posts/${UPDATED_ID}`;

    let UPDATED_OBJ = {
        title: titleControl.value,
        body: bodyControl.value,
        userId: userIdControl.value,
        id: UPDATED_ID
    };

    let xhr = new XMLHttpRequest();
    xhr.open('PATCH', UPDATE_URL);
    xhr.setRequestHeader("Content-type", "application/json; charset=UTF-8");
    xhr.send(JSON.stringify(UPDATED_OBJ));

    xhr.onload = function () {
        if (xhr.status >= 200 && xhr.status <= 299) {
            postForm.reset();
            postSubmitBtn.classList.remove('d-none');
            postUpdatebtn.classList.add('d-none');

           
            let card = document.getElementById(UPDATED_ID).children;
            card[0].innerHTML = `<h1 class="m-0">${UPDATED_OBJ.title}</h1>`;
            card[1].innerHTML = `<p class="m-0">${UPDATED_OBJ.body}</p>`;
             snackBar('The post is updated successfully!!!'),'success'
        }
    };
};





postForm.addEventListener('submit', onPostSubmit)
postUpdatebtn.addEventListener('click', onUpdate)