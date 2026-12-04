import { useEffect, useState } from 'react'
import axios from 'axios';
import "./article.css"
import moment from 'moment';
import { useNavigate } from "react-router-dom";




function Article(props) {
  const navigate = useNavigate();

  const [liked, setLiked] = useState(false);
  const [flag, setflag] = useState(false);
  const [Num, setNum] = useState(1);


  var tags = ["ai", "datascience", "machinelearning", "python"];

  useEffect(() =>{
    tags = props.tagList;
  },[])

  const onClick = () => {
    // setLiked((prev) => !prev)
    setLiked((prev) => !prev)
    if(flag == false){  
      setNum(Num + 1);

       //   axios.post(`http://192.168.0.112:3000/articles/${props.id}/favorite`, {}, {
    //     headers: {
    //       Authorization: `Bearer ${localStorage.getItem("TOKEN_INFORMATION")}`,
    //     },
    //   }).then((res) => {
    //     console.log(res);


    //   }).catch((err) => {

    //   })
    }else{
      setNum(Num - 1);
    }
    setflag(!flag);
    // if (liked == false) {
    //   baseCount += 1;
    //   axios.post(`http://192.168.0.112:3000/articles/${props.id}/favorite`, {}, {
    //     headers: {
    //       Authorization: `Bearer ${localStorage.getItem("TOKEN_INFORMATION")}`,
    //     },
    //   }).then((res) => {
    //     console.log(res);


    //   }).catch((err) => {

    //   })
    // } else {
    //   baseCount -= 1;
    //   axios.delete(`http://192.168.0.112:3000/articles/${props.id}/favorite`, {
    //     headers: {
    //       Authorization: `Bearer ${localStorage.getItem("TOKEN_INFORMATION")}`,
    //     },
    //   })
    //     .then((res) => {
    //       console.log(res);
    //     })
    //     .catch((err) => {
    //       console.error(err);
    //     });
    // }



  }
  
  const nameChange = () =>{
    localStorage.setItem("TEMP_NAME", props.name);
  }

  const changeinformation = () =>{

    localStorage.setItem("DETAIL", props.id);
  }

  const Click = () =>{
    navigate(`/Detail/${props.title.replaceAll(" ", "-")}`);
    console.log("props===>>>",props);
     
  }



  return (
    <>

      <article className="article-card" onClick={() =>{changeinformation()}}>
        <div className="article-header">
          <div className="author-box">
            <div className="author-avatar" aria-label="sarahchen">
              <svg
                viewBox="0 0 24 24"
                width="20"
                height="20"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <circle cx="12" cy="12" r="9" />
                <path d="M9 10h.01" />
                <path d="M15 10h.01" />
                <path d="M8.5 14.5a4.5 4.5 0 0 0 7 0" />
              </svg>
            </div>
            <div className="author-meta" onClick={nameChange}>
              <a
                href="Information"
                className="author-name"
              >
                {props.name}

              </a>
              <span className="article-date">{moment(props.createdAt).format('MMMM D, YYYY')}</span>
            </div>
          </div>

          <button
            type="button"
            onClick={() => onClick()}
            className={`like-btn ${liked ? "is-liked" : ""}`}
          >
            <span aria-hidden="true">♥</span>
            {/* <span>{props.favoritesCount}</span> */}
            <span>{Num}</span>


          </button>
        </div>

        <div className="article-body" onClick={Click}>

          <h2 className="article-title" >
            <a >
              {props.title}
            </a>
          </h2>
          <p className="article-desc">
            {props.body.slice(0, 100)}
          </p>
        </div>
        <div className="article-footer">
          <a
            href="#article-1"
            onClick={(e) => e.preventDefault()}
            className="read-more"
          >
            Read more...
          </a>

          <ul className="tag-list">
            {tags.map((tag) => (
              <li key={tag} className="tag-item">
                {tag}
              </li>
            ))}
          </ul>
        </div>
      </article>
    </>
  )
}

export default Article
